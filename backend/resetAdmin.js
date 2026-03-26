const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const result = await mongoose.connection.collection('admins').updateOne(
    { email: 'admin@collegebatao.com' },
    { $set: { name: 'CollegeBatao' } }
  );
  console.log('Updated:', result.modifiedCount, 'document');
  console.log('New Name: CollegeBatao');
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });