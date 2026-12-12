
// Get the required HTML elements
const demoForm = document.getElementById("demoForm");
const nickname = document.getElementById("nickname");
const profile = document.getElementById("profile");
const profileName = document.getElementById("profileName");
const signOut = document.getElementById("signOut");

// Handle demo sign-in
demoForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = nickname.value.trim();

    if (name === "") {
        alert("Please enter your nickname");
        return;
    }

    profileName.textContent = name;

    demoForm.style.display = "none";
    profile.hidden = false;

    profile.scrollIntoView({ behavior: "smooth" });
});

// Handle sign-out
signOut.addEventListener("click", function() {
    profile.hidden = true;
    demoForm.style.display = "flex";
    nickname.value = "";
});
