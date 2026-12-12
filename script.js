
// ==========================================
// LEARNING ACTIVITY PLATFORM
// Activity and Practice Data Management
// ==========================================


// GET HTML ELEMENTS
const demoForm = document.getElementById("demoForm");
const nickname = document.getElementById("nickname");
const profile = document.getElementById("profile");
const profileName = document.getElementById("profileName");
const signOut = document.getElementById("signOut");

const activityForm = document.getElementById("activityForm");
const activityEditor = document.getElementById("activityEditor");
const activityList = document.getElementById("activityList");

const practiceForm = document.getElementById("practiceForm");
const practiceEditor = document.getElementById("practiceEditor");
const practiceList = document.getElementById("practiceList");

const activityPractice = document.getElementById("activityPractice");


// ==========================================
// INITIAL SAMPLE DATA
// ==========================================

const defaultActivities = [
    {
        id: 1,
        title: "Water Quality Experiment",
        type: "simulation",
        description: "Explore how different conditions affect water quality.",
        instructions: "Study the given situation and observe the changes.",
        content: "Simulation: Imagine a water sample with increasing pollution. Observe how water quality changes and explain the possible effects.",
        reflectionQuestions: [
            "What changes did you observe?",
            "What could be done to improve water quality?"
        ],
        outcomeTags: ["observation", "problem-solving"],
        practiceId: 101,
        completed: false
    }
];

const defaultPractices = [
    {
        id: 101,
        title: "Water Quality Observation",
        description: "A practice exercise related to the water quality simulation.",
        instructions: "Write three observations about water pollution. Suggest two ways to reduce it.",
        tags: ["observation", "problem-solving"]
    }
];


// ==========================================
// LOAD DATA FROM LOCAL STORAGE
// ==========================================

function loadData(key, defaultData) {
    try {
        const savedData = localStorage.getItem(key);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            if (Array.isArray(parsedData)) {
                return parsedData;
            }
        }
    } catch (error) {
        console.error("Unable to load saved data:", error);
    }

    return defaultData;
}

let activities = loadData("learningActivities", defaultActivities);
let practices = loadData("learningPractices", defaultPractices);

let editingActivityId = null;
let editingPracticeId = null;


// SAVE DATA
function saveData() {
    localStorage.setItem("learningActivities", JSON.stringify(activities));
    localStorage.setItem("learningPractices", JSON.stringify(practices));
}


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

function getActivityTypeName(type) {
    const types = {
        game: "Game or Challenge",
        story: "Story or Scenario",
        simulation: "Experiment or Simulation",
        quiz: "Quiz"
    };

    return types[type] || "Activity";
}

function getTags(value) {
    return value
        .split(",")
        .map(tag => tag.trim().toLowerCase())
        .filter(tag => tag !== "");
}

function getLines(value) {
    return value
        .split("\n")
        .map(line => line.trim())
        .filter(line => line !== "");
}

function getPracticeById(id) {
    return practices.find(practice => practice.id === Number(id));
}


// ==========================================
// DEMO SIGN-IN
// ==========================================

demoForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = nickname.value.trim();

    if (!name) {
        alert("Please enter your nickname.");
        return;
    }

    profileName.textContent = name;
    demoForm.hidden = true;
    profile.hidden = false;

    profile.scrollIntoView({ behavior: "smooth" });
});

signOut.addEventListener("click", function() {
    profile.hidden = true;
    demoForm.hidden = false;
    nickname.value = "";
});


// ==========================================
// ACTIVITY FORM
// ==========================================

document.getElementById("showActivityForm").addEventListener("click", function() {
    resetActivityForm();
    activityEditor.hidden = false;
    activityEditor.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("cancelActivity").addEventListener("click", function() {
    activityEditor.hidden = true;
    resetActivityForm();
});

function resetActivityForm() {
    activityForm.reset();
    editingActivityId = null;

    document.getElementById("activityFormTitle").textContent = "Create Activity";

    document.querySelector("#activityForm button[type='submit']")
        .textContent = "Save Activity";
}


// SAVE OR UPDATE ACTIVITY
activityForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("activityTitle").value.trim();
    const type = document.getElementById("activityType").value;
    const description = document.getElementById("activityDescription").value.trim();
    const instructions = document.getElementById("activityInstructions").value.trim();
    const content = document.getElementById("activityContent").value.trim();

    const reflectionQuestions = getLines(
        document.getElementById("reflectionQuestions").value
    );

    const outcomeTags = getTags(
        document.getElementById("outcomeTags").value
    );

    const practiceId = document.getElementById("activityPractice").value;

    if (!title || !description || !instructions) {
        alert("Please complete all required activity fields.");
        return;
    }

    const activityData = {
        id: editingActivityId || Date.now(),
        title,
        type,
        description,
        instructions,
        content,
        reflectionQuestions,
        outcomeTags,
        practiceId: practiceId ? Number(practiceId) : null,
        completed: editingActivityId
            ? activities.find(a => a.id === editingActivityId).completed
            : false
    };

    if (editingActivityId) {
        const index = activities.findIndex(
            activity => activity.id === editingActivityId
        );

        activities[index] = activityData;
        alert("Activity updated successfully!");
    } else {
        activities.push(activityData);
        alert("New activity added successfully!");
    }

    saveData();
    resetActivityForm();
    activityEditor.hidden = true;

    renderActivities();
    renderProgress();
});


// ==========================================
// DISPLAY ACTIVITIES
// ==========================================

function renderActivities() {
    activityList.innerHTML = "";

    if (activities.length === 0) {
        activityList.innerHTML = "<p>No activities available. Add your first activity!</p>";
        return;
    }

    activities.forEach(activity => {
        const practice = getPracticeById(activity.practiceId);

        const card = document.createElement("article");
        card.className = "item-card";

        const reflections = activity.reflectionQuestions.length
            ? `<div class="detail-block">
                <strong>Reflection Questions:</strong>
                <ul>
                    ${activity.reflectionQuestions.map(question =>
                        `<li>${escapeHTML(question)}</li>`
                    ).join("")}
                </ul>
               </div>`
            : "";

        const tags = activity.outcomeTags.length
            ? activity.outcomeTags.map(tag =>
                `<span class="tag">${escapeHTML(tag)}</span>`
            ).join("")
            : "<span>No outcome tags</span>";

        card.innerHTML = `
            <div class="card-header">
                <span class="type-label">
                    ${escapeHTML(getActivityTypeName(activity.type))}
                </span>
                <span class="status-label">
                    ${activity.completed ? "Completed" : "Not Completed"}
                </span>
            </div>

            <h3>${escapeHTML(activity.title)}</h3>

            <p>${escapeHTML(activity.description)}</p>

            <div class="detail-block">
                <strong>Instructions:</strong>
                <p>${escapeHTML(activity.instructions)}</p>
            </div>

            <div class="detail-block">
                <strong>Activity Content:</strong>
                <p>${escapeHTML(activity.content || "No additional content.")}</p>
            </div>

            ${reflections}

            <div class="detail-block">
                <strong>Outcome Tags:</strong>
                <div class="tags">${tags}</div>
            </div>

            <div class="detail-block">
                <strong>Matching Practice:</strong>
                <p>${practice
                    ? escapeHTML(practice.title)
                    : "No practice linked."}</p>
            </div>

            <div class="card-actions">
                <button data-action="complete" data-id="${activity.id}">
                    ${activity.completed ? "Mark Incomplete" : "Mark Complete"}
                </button>

                <button class="secondary-btn"
                    data-action="edit" data-id="${activity.id}">
                    Edit
                </button>

                <button class="danger-btn"
                    data-action="delete" data-id="${activity.id}">
                    Delete
                </button>
            </div>
        `;

        activityList.appendChild(card);
    });
}


// ==========================================
// ACTIVITY EDIT AND DELETE
// ==========================================

activityList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const activity = activities.find(item => item.id === id);

    if (!activity) return;

    if (action === "complete") {
        activity.completed = !activity.completed;
        saveData();
        renderActivities();
        renderProgress();
    }

    if (action === "edit") {
        editingActivityId = id;

        document.getElementById("activityTitle").value = activity.title;
        document.getElementById("activityType").value = activity.type;
        document.getElementById("activityDescription").value = activity.description;
        document.getElementById("activityInstructions").value = activity.instructions;
        document.getElementById("activityContent").value = activity.content;

        document.getElementById("reflectionQuestions").value =
            activity.reflectionQuestions.join("\n");

        document.getElementById("outcomeTags").value =
            activity.outcomeTags.join(", ");

        renderPracticeOptions();
        document.getElementById("activityPractice").value =
            activity.practiceId || "";

        document.getElementById("activityFormTitle").textContent = "Edit Activity";

        document.querySelector("#activityForm button[type='submit']")
            .textContent = "Update Activity";

        activityEditor.hidden = false;
        activityEditor.scrollIntoView({ behavior: "smooth" });
    }

    if (action === "delete") {
        if (confirm("Are you sure you want to delete this activity?")) {
            activities = activities.filter(item => item.id !== id);

            saveData();
            renderActivities();
            renderProgress();
        }
    }
});


// ==========================================
// PRACTICE FORM
// ==========================================

document.getElementById("showPracticeForm").addEventListener("click", function() {
    resetPracticeForm();
    practiceEditor.hidden = false;
    practiceEditor.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("cancelPractice").addEventListener("click", function() {
    practiceEditor.hidden = true;
    resetPracticeForm();
});

function resetPracticeForm() {
    practiceForm.reset();
    editingPracticeId = null;

    document.getElementById("practiceFormTitle").textContent = "Create Practice";

    document.querySelector("#practiceForm button[type='submit']")
        .textContent = "Save Practice";
}


// SAVE OR UPDATE PRACTICE
practiceForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("practiceTitle").value.trim();
    const description = document.getElementById("practiceDescription").value.trim();
    const instructions = document.getElementById("practiceInstructions").value.trim();

    const tags = getTags(
        document.getElementById("practiceTags").value
    );

    if (!title || !description || !instructions) {
        alert("Please complete all required practice fields.");
        return;
    }

    const practiceData = {
        id: editingPracticeId || Date.now(),
        title,
        description,
        instructions,
        tags
    };

    if (editingPracticeId) {
        const index = practices.findIndex(
            practice => practice.id === editingPracticeId
        );

        practices[index] = practiceData;
        alert("Practice updated successfully!");
    } else {
        practices.push(practiceData);
        alert("New practice added successfully!");
    }

    saveData();
    resetPracticeForm();
    practiceEditor.hidden = true;

    renderPractices();
    renderPracticeOptions();
    renderActivities();
});


// ==========================================
// DISPLAY PRACTICES
// ==========================================

function renderPractices() {
    practiceList.innerHTML = "";

    if (practices.length === 0) {
        practiceList.innerHTML = "<p>No practice exercises available.</p>";
        return;
    }

    practices.forEach(practice => {
        const matchingActivities = activities.filter(activity => {
            return Number(activity.practiceId) === Number(practice.id);
        });

        const card = document.createElement("article");
        card.className = "item-card";

        card.innerHTML = `
            <h3>${escapeHTML(practice.title)}</h3>

            <p>${escapeHTML(practice.description)}</p>

            <div class="detail-block">
                <strong>Practice Instructions:</strong>
                <p>${escapeHTML(practice.instructions)}</p>
            </div>

            <div class="detail-block">
                <strong>Related Outcome Tags:</strong>
                <div class="tags">
                    ${practice.tags.map(tag =>
                        `<span class="tag">${escapeHTML(tag)}</span>`
                    ).join("")}
                </div>
            </div>

            <div class="detail-block">
                <strong>Linked Activities:</strong>
                <p>
                    ${matchingActivities.length
                        ? matchingActivities.map(activity =>
                            escapeHTML(activity.title)
                          ).join(", ")
                        : "No activities currently linked."}
                </p>
            </div>

            <div class="card-actions">
                <button class="secondary-btn"
                    data-action="edit-practice" data-id="${practice.id}">
                    Edit
                </button>

                <button class="danger-btn"
                    data-action="delete-practice" data-id="${practice.id}">
                    Delete
                </button>
            </div>
        `;

        practiceList.appendChild(card);
    });
}


// ==========================================
// PRACTICE EDIT AND DELETE
// ==========================================

practiceList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const practice = practices.find(item => item.id === id);

    if (!practice) return;

    if (action === "edit-practice") {
        editingPracticeId = id;

        document.getElementById("practiceTitle").value = practice.title;
        document.getElementById("practiceDescription").value = practice.description;
        document.getElementById("practiceInstructions").value = practice.instructions;
        document.getElementById("practiceTags").value = practice.tags.join(", ");

        document.getElementById("practiceFormTitle").textContent = "Edit Practice";

        document.querySelector("#practiceForm button[type='submit']")
            .textContent = "Update Practice";

        practiceEditor.hidden = false;
        practiceEditor.scrollIntoView({ behavior: "smooth" });
    }

    if (action === "delete-practice") {
        const linkedActivities = activities.filter(
            activity => Number(activity.practiceId) === id
        );

        if (linkedActivities.length > 0) {
            alert("This practice is linked to an activity. Unlink it before deleting.");
            return;
        }

        if (confirm("Are you sure you want to delete this practice?")) {
            practices = practices.filter(item => item.id !== id);

            saveData();
            renderPractices();
            renderPracticeOptions();
        }
    }
});


// ==========================================
// MATCHING PRACTICE OPTIONS
// ==========================================

function renderPracticeOptions() {
    const currentValue = activityPractice.value;

    activityPractice.innerHTML =
        '<option value="">No practice linked</option>';

    practices.forEach(practice => {
        const option = document.createElement("option");

        option.value = practice.id;
        option.textContent = practice.title;

        activityPractice.appendChild(option);
    });

    if (practices.some(p => String(p.id) === currentValue)) {
        activityPractice.value = currentValue;
    }
}


// ==========================================
// AUTOMATIC PRACTICE MATCHING
// ==========================================

// Suggest practices with similar outcome tags.
function findMatchingPractices(activity) {
    return practices.filter(practice => {
        return practice.tags.some(tag =>
            activity.outcomeTags.includes(tag)
        );
    });
}


// ==========================================
// PROGRESS TRACKING
// ==========================================

function renderProgress() {
    const total = activities.length;

    const completed = activities.filter(
        activity => activity.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressText").textContent =
        `${completed} of ${total} activities completed`;

    document.getElementById("progressPercentage").textContent =
        `${percentage}% completed`;

    document.getElementById("progressBar").style.width =
        percentage + "%";

    const completedList = document.getElementById("completedList");

    completedList.innerHTML = "";

    const completedActivities = activities.filter(
        activity => activity.completed
    );

    if (completedActivities.length === 0) {
        completedList.innerHTML =
            "<li>No activities completed yet.</li>";
        return;
    }

    completedActivities.forEach(activity => {
        const li = document.createElement("li");
        li.textContent = activity.title;
        completedList.appendChild(li);
    });
}


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp() {
    renderActivities();
    renderPractices();
    renderPracticeOptions();
    renderProgress();
}

initializeApp();
