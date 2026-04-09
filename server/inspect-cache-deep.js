const mongoose = require('mongoose');
const dotenv = require('dotenv');
const StudyCache = require('./models/StudyCache');

dotenv.config();

async function inspectCache() {
  await mongoose.connect(process.env.MONGO_URI);
  const cache = await StudyCache.findOne({ skillKey: 'react' });
  if (cache) {
    console.log('--- ROOT KEYS ---');
    console.log(Object.keys(cache.data));
    
    console.log('--- JOB MARKET KEYS ---');
    if (cache.data.jobMarket) console.log(Object.keys(cache.data.jobMarket));
    
    console.log('--- NEWS BLOG KEYS ---');
    if (cache.data.newsBlog) console.log(Object.keys(cache.data.newsBlog));
    
    console.log('--- QUIZ PREP KEYS ---');
    if (cache.data.quizPrep) console.log(Object.keys(cache.data.quizPrep));

    console.log('--- RAW NEWS BLOG CONTENT ---');
    console.log(JSON.stringify(cache.data.newsBlog, null, 2));
  } else {
    console.log('No cache found for react');
  }
  process.exit(0);
}

inspectCache();
