# Deployment Plan (Zero Trust Demo) - authored by the team

**Goal:** Deploy the demo website to a cloud provider and integrate a cloud Identity Provider
(choose one: Google Identity Platform,
Перейти в Google Cloud Console:
https://console.cloud.google.com

Для этого проекта

Перейти в раздел:
APIs & Services → Credentials

Нажать Create Credentials → OAuth Client ID.

Тип приложения выбрать: Web Application.

Добавить Redirect URI:

http://localhost:3000/api/auth/google/callback


После создания система выдаст:

GOOGLE_CLIENT_ID

GOOGLE_CLIENT_SECRET

Добавить значения в файл .env:

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
SESSION_SECRET=yourStrongSecret

2. Установка необходимых пакетов

Выполнить в терминале:

npm install passport passport-google-oauth20


Эти пакеты позволяют приложению выполнять OAuth-аутентификацию через Google.

3. Настройка Google Strategy в server.js

В начале файла добавить:

const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;


Перед app.listen() вставить настройку стратегии:

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async function(accessToken, refreshToken, profile, done) {
    // Проверка существующего пользователя
    const users = JSON.parse(fs.readFileSync('users.json'));
    let user = users.find(u => u.googleId === profile.id);


    if (!user) {
      user = {
        id: Date.now(),
        googleId: profile.id,
        username: profile.emails[0].value,
        role: "user"
      };
      users.push(user);
      fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
    }

    return done(null, user);
  }
));


Эта логика:

принимает Google профиль

ищет пользователя в базе

создаёт нового, если нет

передаёт объект пользователя в сессию

4. Добавление маршрутов авторизации

Вставить маршруты в server.js:

app.get('/api/auth/google',
  passport.authenticate('google', { scope: ['email', 'profile'] })
);

app.get('/api/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login.html' }),
  function(req, res) {
    req.session.user = req.user;
    res.redirect("/protected.html");
  }
);


Эти маршруты:

отправляют пользователя на Google login page

принимают успешный токен

создают авторизованную сессию

5. Добавление кнопки входа через Google на странице login.html

На страницу авторизации добавить:

<a class="oauth-btn google" href="/api/auth/google">
  Sign In with Google
</a>


При нажатии пользователь перенаправляется на Google-авторизацию.
   