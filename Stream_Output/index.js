const express = require('express');
const dotenv = require('dotenv');
const router = require('./route');
const cors = require('cors');
const app = express();
dotenv.config();

app.use(cors());

// Middleware to parse JSON requests
app.use(express.json());

//Mount the routes
app.use('/api/v1', router);

//Default route for health check
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running."
    });
});


app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
})