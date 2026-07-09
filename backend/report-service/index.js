const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Report Service connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const reportSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  latitude: { type: Number },
  longitude: { type: Number },
  photo_url: { type: String },
  status: { type: String, default: 'PENDING' },
  created_at: { type: Date, default: Date.now }
});

const Report = mongoose.model('Report', reportSchema);

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

app.post('/reports', authenticate, async (req, res) => {
  const { title, description, latitude, longitude, photo_url } = req.body;
  
  if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
  }
  
  try {
    const report = new Report({
      userId: req.user.userId,
      title,
      description,
      latitude,
      longitude,
      photo_url
    });
    await report.save();
    
    // Map _id to id to match frontend expectation
    const reportObj = report.toObject();
    reportObj.id = reportObj._id;
    
    res.status(201).json(reportObj);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/reports', authenticate, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user.userId }).sort({ created_at: -1 });
    
    const reportsMapped = reports.map(r => {
        const obj = r.toObject();
        obj.id = obj._id;
        return obj;
    });
    
    res.json(reportsMapped);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/reports/:id', authenticate, async (req, res) => {
  try {
    const result = await Report.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!result) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json({ message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

const port = process.env.PORT || 3002;
app.listen(port, () => {
  console.log(`Report service running on port ${port}`);
});
