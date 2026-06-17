const express = require("express");
const cors = require("cors");
const ical = require("node-ical");




// Fix for node-fetch v3
const fetch =
    (...args) =>
        import("node-fetch")
            .then(({ default: fetch }) =>
                fetch(...args)
            );

const app = express();
app.use(express.json());

// ==========================
// MIDDLEWARE
// ==========================

app.use(cors());

app.use(express.static("public"));


// ==========================
// CANVAS EVENTS ROUTE
// ==========================

app.get("/events", async (req, res) => {

    try {

        const feed = req.query.feed;

        // No feed submitted
        if (!feed) {

            return res.status(400).json({
                error: "Missing Canvas feed URL"
            });
        }

        // Load ICS data
        const data =
            await ical.async.fromURL(feed);

        const events = [];

        // Parse calendar events
        for (const key in data) {

            const event = data[key];

            if (event.type === "VEVENT") {

                events.push({

                    title:
                        event.summary,

                    start:
                        event.start,

                    end:
                        event.end,

                    description:
                        event.description || ""
                });
            }
        }

        // Sort upcoming events
        events.sort((a, b) =>
            new Date(a.start) -
            new Date(b.start)
        );

        res.json(events);

    }
    catch (err) {

        console.error(
            "Canvas Error:",
            err
        );

        res.status(500).json({
            error:
                "Failed to load Canvas calendar"
        });
    }
});


// ==========================
// SONG OF THE DAY ROUTE
// ==========================

app.get("/song", async (req, res) => {

    try {

        const response =
            await fetch(
                "https://rss.applemarketingtools.com/api/v2/us/music/most-played/100/songs.json"
            );

        const data =
            await response.json();

        const songs =
            data.feed.results;

        // ==========================
        // DAILY DETERMINISTIC PICK
        // ==========================

        const today =
            new Date();

        const seed =
            today.getFullYear() * 1000 +
            (today.getMonth() + 1) * 100 +
            today.getDate();

        const index =
            seed % songs.length;

        const song =
            songs[index];

        res.json({

            title:
                song.name,

            artist:
                song.artistName,

            artwork:
                song.artworkUrl100,

            url:
                song.url
        });

    }
    catch (err) {

        console.error(
            "Song Error:",
            err
        );

        res.status(500).json({
            error:
                "Failed to load song"
        });
    }
});


// ==========================
// HEALTH CHECK
// ==========================




app.get("/", (req, res) => {

    res.send(
        "Student Dashboard Server Running"
    );
});


// ==========================
// START SERVER
// ==========================

const PORT =
    process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );
});