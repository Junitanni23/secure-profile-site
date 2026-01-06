const express = require("express");
const session = require("express-session");
const fs = require("fs");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(
  session({
    secret: "hemmelig-nøgle",
    resave: false,
    saveUninitialized: true,
  })
);

// Hent brugere
function getUsers() {
  return JSON.parse(fs.readFileSync("users.json"));
}

// Gem brugere
function saveUsers(users) {
  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
}

// Opret bruger
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  const users = getUsers();

  if (users[username]) {
    return res.send("Bruger findes allerede");
  }

  users[username] = { password };
  saveUsers(users);
  res.redirect("/login.html");
});

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = getUsers();

  if (users[username] && users[username].password === password) {
    req.session.user = username;
    res.redirect("/profile.html");
  } else {
    res.send("Forkert login");
  }
});

// Se andres profil (kræver deres login)
app.post("/view-profile", (req, res) => {
  const { username, password } = req.body;
  const users = getUsers();

  if (users[username] && users[username].password === password) {
    res.send(`Profil: ${username}`);
  } else {
    res.send("Ingen adgang");
  }
});

app.listen(3000, () => console.log("Server kører på http://localhost:3000"));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server kører på port " + PORT);
});
