document
    .getElementById("saveFeed")
    .addEventListener("click", () => {

        const feed =
            document.getElementById("feedInput").value;

        localStorage.setItem(
            "canvasFeed",
            feed
        );

        loadCanvasEvents();
    });





// ==========================
// SETUP PANEL
// ==========================

document
    .getElementById("saveFeed")
    .addEventListener("click", async () => {

        const feedInput =
            document.getElementById("feedInput");

        const feed =
            feedInput.value.trim();

        // Empty input
        if (!feed) {

            alert(
                "Please paste your Canvas feed."
            );

            return;
        }

        // Save feed locally
        localStorage.setItem(
            "canvasFeed",
            feed
        );

        try {

            // Attempt loading events
            await loadCanvasEvents();

            // Hide setup panel
            document.querySelector(".setup-panel")
                .style.display = "none";

        }
        catch (error) {

            console.error(error);

            alert(
                "Failed to connect Canvas feed."
            );
        }
    });


// ==========================
// AUTO HIDE IF FEED EXISTS
// ==========================

window.addEventListener("DOMContentLoaded", () => {

    const savedFeed =
        localStorage.getItem("canvasFeed");

    if (savedFeed) {

        document.querySelector(".setup-panel")
            .style.display = "none";

        loadCanvasEvents();
    }
});
// ==========================
// WEATHER
// ==========================

async function loadWeather() {

    try {

        let response = await fetch(
            "https://api.openweathermap.org/data/2.5/weather?q=Fort%20Collins,US&units=imperial&appid=84a9d2a1d379af9d22f1d6e19ebcd3b9"
        );

        let data = await response.json();

        console.log(data);

        // Update HTML
        document.getElementById("city").textContent =
            data.name;

        document.getElementById("temperature").textContent =
            `${Math.round(data.main.temp)}°`;

        document.getElementById("description").textContent =
            data.weather[0].description;

        // Wind speed
        const windElement =
            document.querySelector(".wind-value");

        if (windElement) {
            windElement.textContent =
                `${Math.round(data.wind.speed)} mph`;
        }

        // Humidity
        const humidityElement =
            document.querySelector(".humidity-value");

        if (humidityElement) {
            humidityElement.textContent =
                `${data.main.humidity}%`;
        }

        // Weather icon
        const weatherMain =
            data.weather[0].main.toLowerCase();

        let iconPath =
            "weatherImages/cloudy.png";

        if (weatherMain.includes("cloud")) {
            iconPath = "weatherImages/cloudy.png";
        }
        else if (weatherMain.includes("rain")) {
            iconPath = "weatherImages/rainy.png";
        }
        else if (weatherMain.includes("clear")) {
            iconPath = "weatherImages/sunny.png";
        }
        else if (weatherMain.includes("snow")) {
            iconPath = "weatherImages/snow.png";
        }
        else if (weatherMain.includes("thunder")) {
            iconPath = "weatherImages/storm.png";
        }

        document.getElementById("weatherIcon").src =
            iconPath;

    }
    catch (error) {

        console.error(
            "Weather failed to load:",
            error
        );
    }
}

// ==========================
// CANVAS EVENTS
// ==========================

async function loadCanvasEvents() {

    const eventsContainer =
        document.getElementById("calendarEvents");

    const feed =
        localStorage.getItem("canvasFeed");

    if (!feed) {

        eventsContainer.innerHTML = `
            <div class="loading">
                Add your Canvas feed above.
            </div>
        `;

        return;
    }

    try {

        const response =
            await fetch(
                `/events?feed=${encodeURIComponent(feed)}`
            );

        // 🚨 If server returns bad response, throw error
        if (!response.ok) {
            throw new Error("Invalid Canvas feed");
        }

        const data =
            await response.json();

        eventsContainer.innerHTML = "";

        const now = new Date();

        const futureEvents =
            data.filter(event =>
                new Date(event.start) > now
            );

        futureEvents.slice(0, 10).forEach(event => {

            const eventDiv =
                document.createElement("div");

            eventDiv.classList.add("event");

            const date =
                new Date(event.start);

            eventDiv.innerHTML = `
                <div class="event-title">
                    ${event.title}
                </div>

                <div class="event-date">
                    ${date.toLocaleDateString([], {
                        weekday: "short",
                        month: "short",
                        day: "numeric"
                    })}
                    •
                    ${date.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit"
                    })}
                </div>
            `;

            eventsContainer.appendChild(eventDiv);
        });

        if (futureEvents.length === 0) {

            eventsContainer.innerHTML = `
                <div class="loading">
                    No upcoming assignments.
                </div>
            `;
        }

    }
    catch (error) {

        console.error("Canvas error:", error);

        // 🚨 AUTO RECOVERY: remove bad feed
        localStorage.removeItem("canvasFeed");

        // show setup panel again
        document.querySelector(".setup-panel")
            .style.display = "flex";

        eventsContainer.innerHTML = `
            <div class="loading">
                Invalid Canvas feed. Please reconnect.
            </div>
        `;
    }
}

// ==========================
// SONGS + QUOTE OF THE DAY
// ==========================



async function loadSongOfTheDay() {

    try {

        const response =
            await fetch("/song");

        const song =
            await response.json();

        // Update UI
        document.getElementById("songTitle")
            .textContent =
            song.title;

        document.getElementById("songArtist")
            .textContent =
            song.artist;

        document.getElementById("songArtwork").src =
            song.artwork.replace(/100x100bb.jpg/, "600x600bb.jpg");

        document.getElementById("songArtwork")
            .alt =
            song.title;

        // Quote system (unchanged)
        const quotes = [

            "Design is intelligence made visible.",
            "Done is better than perfect.",
            "Stay curious.",
            "Make something weird today.",
            "Creativity takes courage.",
            "Prototype first. Panic later.",
            "Good design feels invisible.",
            "Rest is productive too."
        ];

        const randomQuote =
            quotes[
                Math.floor(
                    Math.random() * quotes.length
                )
            ];

        document.getElementById("dailyQuote")
            .textContent =
            `"${randomQuote}"`;

    }
    catch (error) {

        console.error(
            "Song failed:",
            error
        );
    }
}





// ==========================
// INITIALIZE
// ==========================




loadWeather();
loadCanvasEvents();
loadSongOfTheDay();