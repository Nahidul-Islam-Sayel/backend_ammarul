const express = require('express');
const mongoose= require('mongoose');
const fs = require("fs-extra");
const path = require("path");
// const fileUpload = require('express-fileupload')
const dotenv = require("dotenv");
const AdminLoginHandeler= require('./RouteHandler/AdminLoginHandeler')
var cors = require('cors');
const bookRoutes = require("./RouteHandler/books");
const app = express()
dotenv.config()
// database connection
mongoose.connect(`mongodb+srv://sametakbo:sametakbo@cluster0.d8lte.mongodb.net/ammarvai?retryWrites=true&w=majority`)
.then(()=>{
    console.log('connection sucessuful')
})
.catch(err=>console.log(err))

app.use(express.json());
app.use(cors()) 
app.use('/SingUpAdmin',AdminLoginHandeler);
app.use('/books',bookRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.use(express.static('Uploads'))
// app.use(fileUpload);
// default error handler to handle error
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: err });
}

app.use(errorHandler);



app.get('/test', (req, res) => {
  res.send("OKAY!")
})

module.exports = app