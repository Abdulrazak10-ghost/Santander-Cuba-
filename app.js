const $ = id => document.getElementById(id);

const KEY = "cubaSantanderDemo";

const LOGIN_EMAIL = "cassiemckennie013@gmail.com";
const LOGIN_PASSWORD = "Bigdaddy123!";
const LOGIN_PIN = "1997";

let mode = "login";
let recipient = {};
let timer = null;

const initial = () => ({
    name: "Cassandra Mckennie Mathos",
    email: LOGIN_EMAIL,

    transactions: [
        {
            id: "INH-001",
            title: "Inheritance deposit",
            detail: " estate deposit",
            amount: 25000,
            status: "COMPLETED ",
            credit: true
        },
        {
            id: "SWIFT-001",
            title: "International SWIFT transfer",
            detail: "Previous  transfer",
            amount: -10000,
            status: "UNDER REVIEW ·"
        }
    ]
});

let data;

try {
    data = JSON.parse(localStorage.getItem(KEY)) || initial();
} catch {
    data = initial();
}

const save = () => {
    localStorage.setItem(KEY, JSON.stringify(data));
};

function screen(id) {
    ["welcome", "auth", "dashboard", "swift", "profile"]
        .forEach(x => {
            $(x).classList.toggle("hide", x !== id);
        });
}

function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");

    setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2500);
}

function render() {
    $("hello").textContent = "Cassandra";

    $("history").innerHTML = "";

    [...data.transactions].reverse().forEach(transaction => {
        const row = document.createElement("div");
        row.className = "review";

        const title = document.createElement("b");
        const amount = document.createElement("div");
        const details = document.createElement("small");

        title.textContent = transaction.title;

        amount.textContent =
            (transaction.amount > 0 ? "+" : "−") +
            "$" +
            Math.abs(transaction.amount).toLocaleString(
                "en-CA",
                { minimumFractionDigits: 2 }
            ) +
            " CAD";

        details.textContent =
            transaction.status + " · " + transaction.id;

        row.append(title, amount, details);

        $("history").append(row);
    });

    $("profileEmail").textContent = data.email;
}

function auth(selectedMode) {
    mode = selectedMode;

    $("authTitle").textContent =
        selectedMode === "login"
            ? "Log in to your account"
            : "Create account";

    $("authTag").textContent =
        selectedMode === "login"
            ? "WELCOME BACK"
            : "ACCOUNT REGISTRATION";

    $("authSubmit").textContent =
        selectedMode === "login"
            ? "Log in"
            : "Create account";

    $("switchText").firstChild.textContent =
        selectedMode === "login"
            ? "New here? "
            : "Already registered? ";

    $("switchMode").textContent =
        selectedMode === "login"
            ? "Create account"
            : "Log in";

    $("name").value = "Cassandra Mckennie Mathos";
    $("email").value = "";
    $("password").value = "";

    screen("auth");
}

function step(number) {
    ["s1", "s2", "s3", "loading", "submitted"]
        .forEach((id, index) => {
            $(id).classList.toggle("hide", index !== number - 1);
        });

    $("stepText").textContent =
        number < 4 ? `STEP ${number} OF 3` : "STATUS";

    $("bar").style.width =
        number === 1 ? "33%" :
        number === 2 ? "66%" : "100%";
}

// Authentication navigation

$("loginStart").onclick = () => auth("login");

$("signupStart").onclick = () => auth("signup");

$("switchMode").onclick = () => {
    auth(mode === "login" ? "signup" : "login");
};

$("authForm").onsubmit = event => {
    event.preventDefault();

    const email = $("email").value.trim();
    const password = $("password").value;

    if (
        mode !== "login" ||
        email !== LOGIN_EMAIL ||
        password !== LOGIN_PASSWORD
    ) {
        toast("Invalid account credentials.");
        return;
    }

    data.name = "Cassandra Mckennie Mathos";
    data.email = email;

    save();
    render();

    screen("dashboard");
};

// General navigation

document.querySelectorAll("[data-back]").forEach(button => {
    button.onclick = () => screen(button.dataset.back);
});

document.querySelectorAll("[data-toast]").forEach(button => {
    button.onclick = () => toast(button.dataset.toast);
});

// SWIFT transfer

$("swiftOpen").onclick = () => {
    screen("swift");
    step(1);
};

$("recipientForm").onsubmit = event => {
    event.preventDefault();

    recipient = {
        name: $("recipient").value,
        bank: $("bank").value,
        country: $("country").value,
        iban: $("iban").value,
        bic: $("bic").value,
        address: $("address").value,
        purpose: $("purpose").value
    };

    $("review").innerHTML = "";

    Object.entries(recipient).forEach(([key, value]) => {
        const row = document.createElement("div");
        const label = document.createElement("span");
        const content = document.createElement("span");

        label.textContent = key.toUpperCase();
        content.textContent = value;

        row.append(label, content);

        $("review").append(row);
    });

    step(2);
};

// Edit recipient

$("edit").onclick = () => step(1);

// Amount confirmation

$("toPin").onclick = () => {
    const amount = Number($("amount").value);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 25000
    ) {
        toast("Enter an amount between $1 and $25,000.");
        return;
    }

    step(3);
};

// PIN confirmation and submission

$("submit").onclick = () => {

    if ($("pin").value !== LOGIN_PIN) {
        $("pinError").textContent = "Incorrect PIN.";
        return;
    }

    $("pinError").textContent = "";

    step(4);

    setTimeout(() => {

        const amount = Number($("amount").value);

        const reference =
            "SWIFT-" +
            Math.random().toString(36).slice(2, 8).toUpperCase();

        const transaction = {
            id: reference,
            title: "International SWIFT transfer",
            detail: "To " + recipient.name + " · " + recipient.bank,
            amount: -amount,
            status: "UNDER REVIEW · "
        };

        data.transactions.push(transaction);

        save();
        render();

        $("submittedInfo").textContent =
            "CAD $" +
            amount.toLocaleString("en-CA", {
                minimumFractionDigits: 2
            }) +
            " · " +
            reference;

        step(5);

        if (timer) clearTimeout(timer);

        timer = setTimeout(() => {

            const currentTransaction =
                data.transactions.find(item => item.id === reference);

            if (currentTransaction) {
                currentTransaction.status = "FAILED · ";
            }

            save();
            render();

            $("modal").classList.remove("hide");

        }, 30 * 60 * 1000);

    }, 1500);
};

// Dashboard and profile navigation

$("home").onclick = () => screen("dashboard");

$("dismiss").onclick = () => {
    $("modal").classList.add("hide");
};

$("profileOpen").onclick = () => screen("profile");

$("profileNav").onclick = () => screen("profile");

// Logout

$("logout").onclick = () => {
    screen("welcome");
};

// Initial application state

render();
screen("welcome");
