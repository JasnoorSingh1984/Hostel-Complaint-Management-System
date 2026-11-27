require('dotenv').config();

const MongoStore = require('connect-mongo');

const express = require('express');

const path = require('path');

const cookieParser=require('cookie-parser');

const session=require('express-session');

const passport=require('passport');

const connectDB=require('./config/db');

const pageRoutes=require('./routes/pageRoutes');

const authRoutes=require('./routes/authRoutes');

const complaintRoutes=require('./routes/complaintRoutes');

const globalMiddleware=require('./middlewares/globalMiddleware');

const app = express();



// Database Connection
connectDB();



// Google Auth
require('./auth/google');



// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));



// Static Files
app.use(
    express.static(
        path.join(__dirname, 'public')
    )
);

app.use(
    '/uploads',
    express.static(
        path.join(__dirname, 'uploads')
    )
);



// Body Parser
app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());



// Cookie Parser
app.use(cookieParser());



// Trust Render's proxy
app.set('trust proxy', 1);



// Session stored in MongoDB
app.use(session({

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        collectionName: 'sessions',
        ttl: 14 * 24 * 60 * 60
    }),

    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 14 * 24 * 60 * 60 * 1000
    }

}));



// Passport
app.use(passport.initialize());

app.use(passport.session());



// Global Middleware
app.use(globalMiddleware);



// Routes
app.use('/', pageRoutes);

app.use('/', authRoutes);

app.use('/', complaintRoutes);



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});