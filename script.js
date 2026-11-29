import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const dashboardStatus = document.querySelector("#dashboard-status");
const logoutButton = document.querySelector("#logout-button");

const menuItems = document.querySelectorAll(".menu ul li");
menuItems.forEach((item) => {
    item.addEventListener("click", () => {
        menuItems.forEach((menuItem) => menuItem.classList.remove("active"));
        item.classList.add("active");
    });
});

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    dashboardStatus.textContent = "Signing out...";

    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            throw error;
        }

        window.location.replace("./form.html");
    } catch (error) {
        dashboardStatus.textContent = error.message || "Unable to sign out.";
        logoutButton.disabled = false;
    }
});

async function loadProfile() {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
        throw sessionError;
    }

    if (!session) {
        window.location.replace("./form.html");
        return;
    }

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
        throw error;
    }

    if (!user) {
        window.location.replace("./form.html");
        return;
    }

    const name = user.user_metadata?.username || user.email?.split("@")[0] || "User";
    const role = user.user_metadata?.role || "Member";
    const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toLocaleUpperCase())
        .join("");

    document.querySelector("#profile-name").textContent = name;
    document.querySelector("#profile-role").textContent = role;
    document.querySelector("#profile-email").textContent = user.email || "";
    document.querySelector("#profile-initials").textContent = initials || "U";
    document.querySelector("#welcome-name").textContent = name;
    dashboardStatus.textContent = "Your account details are up to date.";
}

loadProfile().catch((error) => {
    dashboardStatus.textContent = `Unable to load your profile: ${error.message}`;
});