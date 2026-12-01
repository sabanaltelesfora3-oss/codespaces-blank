// ======================================
// PINKSYNC - SCHOOL ORGANIZATION HUB
// ======================================


// 1. LOAD SAVED INFORMATION

let events = JSON.parse(
    localStorage.getItem("pinksync-events") || "[]"
);

let messages = JSON.parse(
    localStorage.getItem("pinksync-messages") || "{}"
);


// 2. SAVE INFORMATION

function saveEvents() {
    localStorage.setItem(
        "pinksync-events",
        JSON.stringify(events)
    );
}

function saveMessages() {
    localStorage.setItem(
        "pinksync-messages",
        JSON.stringify(messages)
    );
}


// 3. GET TODAY'S DATE

function getToday() {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 4. PAGE NAVIGATION

function showPage(pageName) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    const selectedButton = document.querySelector(
        `[data-page="${pageName}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        calendar: "School Calendar",
        events: "Create Event",
        organizations: "Organizations",
        chat: "Organization Chat"
    };

    document.getElementById("page-title").textContent =
        titles[pageName];

    if (pageName === "dashboard") {
        renderDashboard();
    }

    if (pageName === "calendar") {
        renderCalendar();
    }

    if (pageName === "chat") {
        renderChat();
    }
}


// CONNECT NAVIGATION BUTTONS

document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", function() {

        showPage(this.dataset.page);

    });

});


// 5. FORMAT DATE

function formatDate(date) {

    const [year, month, day] = date.split("-");

    const localDate = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    return localDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });

}


// 6. FORMAT TIME

function formatTime(time) {

    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setHours(
        Number(hours),
        Number(minutes)
    );

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
    });

}


// 7. CREATE EVENT CARDS

function createEventCard(event) {

    const card = document.createElement("div");

    card.className = "event-item";


    const name = document.createElement("h3");

    name.textContent = event.name;


    const organization = document.createElement("span");

    organization.className = "org-label";

    organization.textContent = event.organization;


    const date = document.createElement("p");

    date.textContent = "📅 " + formatDate(event.date);


    const time = document.createElement("p");

    time.textContent = "🕒 " + formatTime(event.time);


    const location = document.createElement("p");

    location.textContent = "📍 " + event.location;


    card.append(
        name,
        organization,
        date,
        time,
        location
    );


    if (event.description) {

        const description = document.createElement("p");

        description.textContent = event.description;

        card.appendChild(description);

    }


    return card;

}


// 8. RENDER DASHBOARD

function renderDashboard() {

    const container = document.getElementById(
        "dashboard-events"
    );

    container.replaceChildren();


    document.getElementById("event-count").textContent =
        events.length;


    const upcoming = [...events]

        .filter(event => event.date >= getToday())

        .sort((a, b) =>
            (a.date + a.time).localeCompare(
                b.date + b.time
            )
        );


    if (upcoming.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent =
            "No upcoming events yet. Create one! ♡";

        container.appendChild(empty);

        return;

    }


    upcoming.slice(0, 5).forEach(event => {

        container.appendChild(
            createEventCard(event)
        );

    });

}


// 9. RENDER SCHOOL CALENDAR

function renderCalendar() {

    const container = document.getElementById(
        "calendar-events"
    );

    const filter = document.getElementById(
        "calendar-filter"
    ).value;


    container.replaceChildren();


    const filteredEvents = [...events]

        .filter(event => {

            return (
                filter === "All" ||
                event.organization === filter
            );

        })

        .sort((a, b) =>
            (a.date + a.time).localeCompare(
                b.date + b.time
            )
        );


    if (filteredEvents.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent =
            "No events found for this organization. ♡";

        container.appendChild(empty);

        return;

    }


    filteredEvents.forEach(event => {

        container.appendChild(
            createEventCard(event)
        );

    });

}


// CALENDAR FILTER

document.getElementById("calendar-filter")
    .addEventListener("change", renderCalendar);


// 10. CREATE A SCHOOL EVENT

document.getElementById("event-form")
    .addEventListener("submit", function(e) {

        e.preventDefault();


        const newEvent = {

            id: Date.now(),

            name: document.getElementById(
                "event-name"
            ).value.trim(),

            organization: document.getElementById(
                "organization"
            ).value,

            date: document.getElementById(
                "event-date"
            ).value,

            time: document.getElementById(
                "event-time"
            ).value,

            location: document.getElementById(
                "event-location"
            ).value.trim(),

            description: document.getElementById(
                "event-description"
            ).value.trim()

        };


        // CHECK EVENT DATE

        if (newEvent.date < getToday()) {

            alert(
                "Please select today or a future date."
            );

            return;

        }


        // SAVE EVENT

        events.push(newEvent);

        saveEvents();


        // RESET FORM

        this.reset();


        // UPDATE WEBSITE

        renderDashboard();

        renderCalendar();


        alert(
            "Your school event has been added successfully! ♡"
        );


        showPage("calendar");

    });


// 11. OPEN A SPECIFIC ORGANIZATION CHAT

function openOrganizationChat(organization) {

    showPage("chat");

    document.getElementById("chat-room").value =
        organization;

    renderChat();

}


// 12. DISPLAY CHAT MESSAGES

function renderChat() {

    const room = document.getElementById(
        "chat-room"
    ).value;


    const container = document.getElementById(
        "chat-messages"
    );


    container.replaceChildren();


    const roomMessages = messages[room] || [];


    if (roomMessages.length === 0) {

        const empty = document.createElement("p");

        empty.className = "muted";

        empty.textContent =
            "No messages yet. Start the conversation! ♡";

        container.appendChild(empty);

        return;

    }


    roomMessages.forEach(message => {

        const item = document.createElement("div");

        item.className = "message";


        const sender = document.createElement("strong");

        sender.textContent = message.sender;


        const content = document.createElement("p");

        content.textContent = message.text;


        const time = document.createElement("small");

        time.textContent = message.time;


        item.append(
            sender,
            content,
            time
        );


        container.appendChild(item);

    });


    container.scrollTop = container.scrollHeight;

}


// CHANGE CHAT ROOM

document.getElementById("chat-room")
    .addEventListener("change", renderChat);


// 13. SEND A MESSAGE

document.getElementById("chat-form")
    .addEventListener("submit", function(e) {

        e.preventDefault();


        const input = document.getElementById(
            "chat-input"
        );


        const messageText = input.value.trim();


        if (!messageText) return;


        const room = document.getElementById(
            "chat-room"
        ).value;


        if (!messages[room]) {

            messages[room] = [];

        }


        messages[room].push({

            sender: "Student Officer",

            text: messageText,

            time: new Date().toLocaleTimeString(
                [],
                {
                    hour: "numeric",
                    minute: "2-digit"
                }
            )

        });


        saveMessages();


        input.value = "";


        renderChat();

    });


// 14. START PINKSYNC

renderDashboard();

renderCalendar();

console.log("PinkSync is running! ♡"); 