const College = require('../models/College');
const Partner = require('../models/Partner');

// ─────────────────────────────────────────────────────────────
// CONFIG & CONSTANTS
// ─────────────────────────────────────────────────────────────
const ABBREVIATIONS = {
    'iit': 'indian institute of technology', 'iim': 'indian institute of management',
    'nit': 'national institute of technology', 'iiit': 'indian institute of information technology',
    'aiims': 'all india institute of medical sciences', 'bits': 'birla institute of technology science',
    'vit': 'vellore institute of technology', 'srm': 'sri ramaswamy memorial',
    'nift': 'national institute of fashion technology', 'jnu': 'jawaharlal nehru university',
    'bhu': 'banaras hindu university', 'amu': 'aligarh muslim university',
    'lpu': 'lovely professional university', 'amity': 'amity university',
};

const STOP_WORDS = new Set(['and', 'the', 'of', 'in', 'at', 'for', 'to', 'a', 'an', 'is', 'are', 'by', 'near']);

// Course key → display name mapping
const COURSE_MAP = {
    'btech': 'B.Tech', 'mba': 'MBA', 'mtech': 'M.Tech', 'mbbs': 'MBBS',
    'bcom': 'B.Com', 'bsc': 'B.Sc', 'ballb': 'BA LLB', 'bba': 'BBA',
    'mca': 'MCA', 'barch': 'B.Arch', 'bed': 'B.Ed', 'bpharm': 'B.Pharm',
    'bams': 'BAMS', 'llb': 'LLB', 'llm': 'LLM', 'msc': 'M.Sc',
    'ma': 'MA', 'bscnursing': 'B.Sc (Nursing)', 'bca': 'BCA',
    'pgdm': 'PGDM',
};

// ─────────────────────────────────────────────────────────────
// CACHE LOGIC
// ─────────────────────────────────────────────────────────────
let cachedPartnerNames = [];
let lastCacheUpdate = 0;
const CACHE_DURATION = 5 * 60 * 1000;

async function getPartnerNames() {
    const now = Date.now();
    if (cachedPartnerNames.length === 0 || (now - lastCacheUpdate > CACHE_DURATION)) {
        try {
            const partners = await Partner.find({ active: true }).select('name').lean();
            cachedPartnerNames = partners.map(p => p.name);
            lastCacheUpdate = now;
        } catch (err) {
            console.error('Partner Cache Error:', err.message);
        }
    }
    return cachedPartnerNames;
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function normalize(s) { return s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim(); }

function expandAbbr(q) {
    const words = normalize(q).split(/\s+/);
    const exp = words.map(w => ABBREVIATIONS[w] || w).join(' ');
    return exp !== normalize(q) ? exp : null;
}

function tokenToConditions(token) {
    const t = normalize(token);
    const escaped = escapeRegex(t);
    if (t.length <= 3 && /^[a-z0-9]+$/.test(t)) {
        const pattern = t.split('').map(char => escapeRegex(char)).join('[.\\s]*');
        return [{ name: { $regex: '\\b' + pattern, $options: 'i' } }];
    }
    return [{ name: { $regex: '\\b' + escaped, $options: 'i' } }];
}

function buildMatchFilter(raw) {
    if (!raw || !raw.trim()) return null;
    const q = normalize(raw.trim());
    const expanded = expandAbbr(q);
    const tokens = q.split(/\s+/).filter(t => t.length >= 1 && !STOP_WORDS.has(t));

    if (tokens.length === 0) return null;

    const tokenConditions = tokens.map(t => ({ $or: tokenToConditions(t) }));
    const mainMatch = { $and: tokenConditions };

    if (expanded) {
        return {
            $or: [
                mainMatch,
                { name: { $regex: '\\b' + escapeRegex(expanded), $options: 'i' } },
                { name: { $regex: escapeRegex(normalize(raw)), $options: 'i' } }
            ]
        };
    }
    return mainMatch;
}

// ─────────────────────────────────────────────────────────────
// CORE SEARCH ENGINE
// ─────────────────────────────────────────────────────────────
async function searchWithRelevance({ filter, searchRaw, skip, limit }) {
    const q = normalize((searchRaw || '').trim());
    const firstToken = q.split(/\s+/).filter(t => !STOP_WORDS.has(t))[0] || q;

    const escapedFull = escapeRegex(q);
    const escapedFirst = escapeRegex(firstToken);
    const partnerNames = await getPartnerNames();

    const pipeline = [
        { $match: filter || {} },
        {
            $addFields: {
                isPartner: { $in: ["$name", partnerNames] },
                _score: {
                    $add: [
                        { $cond: [{ $regexMatch: { input: '$name', regex: '^' + escapedFull, options: 'i' } }, 20, 0] },
                        { $cond: [{ $regexMatch: { input: '$name', regex: escapedFull, options: 'i' } }, 10, 0] },
                        { $cond: [{ $regexMatch: { input: '$name', regex: '^' + escapedFirst, options: 'i' } }, 5, 0] },
                        { $cond: [{ $regexMatch: { input: '$name', regex: '\\b' + escapedFirst, options: 'i' } }, 2, 0] }
                    ]
                }
            }
        },
        { $sort: { isPartner: -1, _score: -1, name: 1 } }
    ];

    const countResult = await College.aggregate([...pipeline, { $count: 'total' }]);
    const total = countResult[0]?.total || 0;

    const docs = await College.aggregate([
        ...pipeline, { $skip: skip }, { $limit: limit }, { $project: { __v: 0, aicte_id: 0 } }
    ]);

    return { docs, total };
}

// ─────────────────────────────────────────────────────────────
// CONTROLLERS
// ─────────────────────────────────────────────────────────────
exports.getColleges = async (req, res) => {
    try {
        const { search = '', type, location, institution_type, level, c, page = 1, limit = 20 } = req.query;
        const pageNum = Math.max(1, Number(page)), limitNum = Math.min(100, Math.max(1, Number(limit))), skip = (pageNum - 1) * limitNum;

        // Base Filtering
        const base = {};
        if (type && type !== 'all') base.type = { $regex: '^' + escapeRegex(type) + '$', $options: 'i' };
        if (institution_type) base.institution_type = { $regex: escapeRegex(institution_type), $options: 'i' };
        if (level) base.level = { $regex: escapeRegex(level), $options: 'i' };
        if (location && location !== 'all') {
            const locRegex = { $regex: escapeRegex(location), $options: 'i' };
            base.$or = [{ city: locRegex }, { state: locRegex }, { area: locRegex }];
        }

        // ── COURSE FILTER (c param) ──────────────────────────────
        // Jab user PGDM/B.Tech etc. pe click karta hai, tab c=pgdm aata hai
        // Hum courses_offered array mein match karte hain
        if (c && COURSE_MAP[c.toLowerCase()]) {
            const courseName = COURSE_MAP[c.toLowerCase()];
            base.courses_offered = { $regex: escapeRegex(courseName), $options: 'i' };
        }
        // ─────────────────────────────────────────────────────────

        const srch = buildMatchFilter(search);
        const filter = (Object.keys(base).length > 0 && srch) ? { $and: [base, srch] } : (srch || base);

        let { docs, total } = await searchWithRelevance({ filter, searchRaw: search, skip, limit: limitNum });

        // Fallback: Agar kuch nahi mila, toh "Loose OR" search karo
        if (total === 0 && search.trim()) {
            const looseFilter = { name: { $regex: escapeRegex(normalize(search)).split(' ').join('|'), $options: 'i' } };
            const fallback = await searchWithRelevance({ filter: (Object.keys(base).length > 0) ? { $and: [base, looseFilter] } : looseFilter, searchRaw: search, skip, limit: limitNum });
            docs = fallback.docs; total = fallback.total;
        }

        return res.json({ success: true, results: docs, total, page: pageNum, pages: Math.ceil(total / limitNum) });
    } catch (err) {
        console.error('[getColleges]', err.message);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.getFeaturedColleges = async (req, res) => {
    try {
        const colleges = await College.find({ ranking: { $exists: true, $gt: 0 } }).sort({ ranking: 1 }).limit(6).lean();
        return res.json({ success: true, results: colleges });
    } catch (err) { return res.status(500).json({ success: false }); }
};

exports.getCollegeById = async (req, res) => {
    try {
        const college = await College.findById(req.params.id).select('-__v').lean();
        return college ? res.json({ success: true, result: college }) : res.status(404).json({ success: false });
    } catch (err) { return res.status(500).json({ success: false }); }
};

exports.searchColleges = async (req, res) => {
    try {
        const { q = '', limit = 10, lat, lon, max_distance = 100 } = req.query;
        if (!q.trim()) return res.status(400).json({ success: false, message: 'Query required' });

        const limitNum = Math.min(20, Math.max(1, Number(limit)));
        const filter = buildMatchFilter(q);

        if (lat && lon) {
            const all = await College.find(filter || {}).limit(200).lean();
            const withDist = all.map(c => {
                const coords = c.location?.coordinates;
                if (!coords) return null;
                const dist = (function (lat1, lon1, lat2, lon2) {
                    const R = 6371;
                    const dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
                    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
                    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                })(Number(lat), Number(lon), coords[1], coords[0]);
                return dist <= Number(max_distance) ? { ...c, distance_km: Math.round(dist * 10) / 10 } : null;
            }).filter(Boolean).sort((a, b) => a.distance_km - b.distance_km).slice(0, limitNum);
            return res.json({ success: true, results: withDist });
        }

        const { docs } = await searchWithRelevance({ filter, searchRaw: q, skip: 0, limit: limitNum });
        return res.json({ success: true, results: docs });
    } catch (err) { return res.status(500).json({ success: false }); }
};