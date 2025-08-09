// D:\Front-end\granduation\backendnodejs\index.js

/* -------------------------------------------------------------------------- */
/*  0. KHỞI TẠO                                                               */
/* -------------------------------------------------------------------------- */
require('dotenv').config(); // Nạp biến môi trường từ .env
const express = require('express');
const app = express();
const cors = require('cors');
const path = require('path');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const flash = require('express-flash');
const moment = require('moment');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/* -------------------------------------------------------------------------- */
/*  1. CẤU HÌNH CORS - ĐẶT TRƯỚC MỌI ROUTE                                    */
/* -------------------------------------------------------------------------- */
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
}));

/* -------------------------------------------------------------------------- */
/*  2. KẾT NỐI DB & CẤU HÌNH VIEW                                            */
/* -------------------------------------------------------------------------- */
const systemConfig = require('./config/system');
const database = require('./config/database');
database.connect();

app.set('views', `${__dirname}/views`);
app.set('view engine', 'pug');
app.locals.prefixAdmin = systemConfig.prefixAdmin;
app.locals.moment = moment;

/* -------------------------------------------------------------------------- */
/*  3. STATIC & MIDDLEWARE CHUNG                                             */
/* -------------------------------------------------------------------------- */
app.use('/tinymce', express.static(path.join(__dirname, 'node_modules', 'tinymce')));
app.use(express.static(`${__dirname}/public`));
app.use(methodOverride('_method'));
app.use(cookieParser());

app.use(session({
    secret: 'secret key',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60000 }
}));

app.use(flash());

/* -------------------------------------------------------------------------- */
/*  4. ROUTES STRIPE (CẦN ĐẶT TRƯỚC BODY PARSER VỚI WEBHOOK)                */
/* -------------------------------------------------------------------------- */
const stripeRoutes = require('./api/v1/routes/stripe.route');
app.use('/', stripeRoutes); // route như /create-checkout-session, /webhook

/* -------------------------------------------------------------------------- */
/*  5. BODY PARSER - ĐẶT SAU STRIPE WEBHOOK ROUTE                            */
/* -------------------------------------------------------------------------- */
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

/* -------------------------------------------------------------------------- */
/*  6. CÁC ROUTER ỨNG DỤNG CHÍNH                                            */
/* -------------------------------------------------------------------------- */
const apiRoutesV1Client = require('./api/v1/routes/client/index.route');
const apiRoutesAdmin = require('./api/v1/routes/admin/index.route');

apiRoutesV1Client(app);  // Mount client routes
apiRoutesAdmin(app);     // Mount admin routes

/* -------------------------------------------------------------------------- */
/*  7. 404 PAGE                                                              */
/* -------------------------------------------------------------------------- */
app.get('*', (req, res) => {
    res.status(404).render('client/pages/error/404', { titlePages: '404 not found' });
});

/* -------------------------------------------------------------------------- */
/*  8. KHỞI ĐỘNG SERVER                                                      */
/* -------------------------------------------------------------------------- */
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`✅ Server is running at: http://localhost:${PORT}`);
});
