const movies = [
    {
        id: 1,
        title: "Big Buck Bunny",
        genre: "Комедия",
        year: 2008,
        emoji: "🐰",
        video: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
    },
    {
        id: 2,
        title: "Sintel",
        genre: "Фэнтези",
        year: 2010,
        emoji: "🐉",
        video: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4"
    },
    {
        id: 3,
        title: "Tears of Steel",
        genre: "Фантастика",
        year: 2012,
        emoji: "🤖",
        video: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"
    }
];

let currentUser = localStorage.getItem("cinemaUser");
let isRegister = false;

const movieList = document.getElementById("movieList");
const ranking = document.getElementById("ranking");

function getRating(id) {
    return JSON.parse(localStorage.getItem("rating_" + id) || "[]");
}

function getAverage(id) {
    const ratings = getRating(id);
    if (!ratings.length) return "Нет оценок";
    return (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);
}

function renderMovies(list = movies) {
    movieList.innerHTML = "";

    list.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie";
        card.innerHTML = `
            <div class="poster">${movie.emoji}</div>
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>${movie.genre} • ${movie.year}</p>
                <div class="rating">⭐ ${getAverage(movie.id)}</div>
                <button onclick="watchMovie(${movie.id})">▶ Смотреть</button>
                <button onclick="rateMovie(${movie.id})">⭐ Оценить</button>
            </div>
        `;
        movieList.appendChild(card);
    });

    renderRanking();
}

function renderRanking() {
    ranking.innerHTML = "";

    const sorted = [...movies].sort((a, b) => {
        const ra = getRating(a.id);
        const rb = getRating(b.id);
        const avgA = ra.length ? ra.reduce((x, y) => x + y, 0) / ra.length : 0;
        const avgB = rb.length ? rb.reduce((x, y) => x + y, 0) / rb.length : 0;
        return avgB - avgA;
    });

    sorted.forEach((movie, index) => {
        const item = document.createElement("div");
        item.className = "rank-item";
        item.textContent = `#${index + 1} ${movie.title} ⭐ ${getAverage(movie.id)}`;
        ranking.appendChild(item);
    });
}

function watchMovie(id) {
    if (!currentUser) {
        alert("Сначала войди в аккаунт!");
        openAuth();
        return;
    }

    const movie = movies.find(m => m.id === id);
    document.getElementById("videoTitle").textContent = movie.title;

    const player = document.getElementById("videoPlayer");
    player.src = movie.video;
    document.getElementById("playerModal").style.display = "flex";
    player.play().catch(() => {});
}

function rateMovie(id) {
    if (!currentUser) {
        alert("Сначала войди в аккаунт!");
        openAuth();
        return;
    }

    const value = Number(prompt("Поставь оценку от 1 до 10:"));
    if (!Number.isInteger(value) || value < 1 || value > 10) {
        alert("Введи число от 1 до 10!");
        return;
    }

    const ratings = getRating(id);
    ratings.push(value);
    localStorage.setItem("rating_" + id, JSON.stringify(ratings));
    renderMovies();
    alert("Спасибо за оценку!");
}

function openAuth() {
    document.getElementById("authModal").style.display = "flex";
}

document.getElementById("loginBtn").onclick = openAuth;

document.getElementById("closeAuth").onclick = () => {
    document.getElementById("authModal").style.display = "none";
};

document.getElementById("switchAuth").onclick = (e) => {
    e.preventDefault();
    isRegister = !isRegister;

    document.getElementById("authTitle").textContent = isRegister ? "Регистрация" : "Вход";
    document.getElementById("authSubmit").textContent = isRegister ? "Зарегистрироваться" : "Войти";
    document.getElementById("username").hidden = !isRegister;
    document.getElementById("switchAuth").innerHTML = isRegister
        ? 'Уже есть аккаунт? <a href="#">Войти</a>'
        : 'Нет аккаунта? <a href="#">Регистрация</a>';
};

document.getElementById("authSubmit").onclick = () => {
    const name = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password || (isRegister && !name)) {
        document.getElementById("authMessage").textContent = "Заполни все поля!";
        return;
    }

    if (!email.includes("@") || password.length < 6) {
        document.getElementById("authMessage").textContent =
            "Проверь почту и пароль (минимум 6 символов).";
        return;
    }

    currentUser = email;
    localStorage.setItem("cinemaUser", currentUser);
    document.getElementById("authModal").style.display = "none";
    document.getElementById("loginBtn").hidden = true;
    document.getElementById("logoutBtn").hidden = false;
    alert("Добро пожаловать в Haydar Cinema!");
};

document.getElementById("logoutBtn").onclick = () => {
    localStorage.removeItem("cinemaUser");
    currentUser = null;
    document.getElementById("loginBtn").hidden = false;
    document.getElementById("logoutBtn").hidden = true;
};

document.getElementById("closePlayer").onclick = () => {
    const player = document.getElementById("videoPlayer");
    player.pause();
    player.src = "";
    document.getElementById("playerModal").style.display = "none";
};

document.getElementById("search").addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = movies.filter(movie =>
        movie.title.toLowerCase().includes(query) ||
        movie.genre.toLowerCase().includes(query)
    );
    renderMovies(filtered);
});

if (currentUser) {
    document.getElementById("loginBtn").hidden = true;
    document.getElementById("logoutBtn").hidden = false;
}

renderMovies();
