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
    balance: 25000,

    transactions: [
        {
            id: "INH-001",
            title: "Inheritance deposit",
            detail: "Deposited From Fathers Estate",
            amount: 25000,
            status: "COMPLETED ",
            credit: true,
            date: new Date().toISOString()
        },
        {
            id: "SWIFT-001",
            title: "International SWIFT transfer",
            detail: "Previous  transfer",
            amount: -10000,
            status: "UNDER REVIEW ·",
            date: new Date().toISOString()
        }
    ]
});

let data;

try {
    data = JSON.parse(localStorage.getItem(KEY)) || initial();
} catch {
    data = initial();
}

// Migrate previously saved data.
if (typeof data.balance !== "number") {
    data.balance = 25000;
}

if (!Array.isArray(data.transactions)) {
    data.transactions = initial().transactions;
}

const save = () => {
    localStorage.setItem(KEY, JSON.stringify(data));
};


// NAVIGATION

function screen(id) {
    ["welcome", "auth", "dashboard", "swift", "profile"]
        .forEach(x => {
            $(x).classList.toggle("hide", x !== id);
        });
}


// NOTIFICATIONS

function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");

    setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2500);
}


// MONEY FORMATTING

function money(amount) {
    return "$" + Math.abs(amount).toLocaleString("en-CA", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " CAD";
}


// DASHBOARD RENDERING

function render() {

    $("hello").textContent = "Cassandra";

    $("balance").innerHTML = "";

    const balanceText = document.createTextNode(
        money(data.balance).replace(" CAD", "")
    );

    const currency = document.createElement("small");
    currency.textContent = " CAD";

    $("balance").append(balanceText, currency);

    $("history").innerHTML = "";

    [...data.transactions].reverse().forEach(transaction => {

        const row = document.createElement("div");
        row.className = "review";
        row.setAttribute("role", "button");
        row.setAttribute("tabindex", "0");
        row.setAttribute("aria-label", "View " + transaction.title);

        const title = document.createElement("b");
        const amount = document.createElement("div");
        const details = document.createElement("small");

        title.textContent = transaction.title;

        amount.textContent =
            (transaction.amount >= 0 ? "+" : "−") +
            money(transaction.amount);

        amount.className =
            transaction.amount >= 0
                ? "amount-credit"
                : "amount-debit";

        details.textContent =
            transaction.status + " · " + transaction.id;

        row.append(title, amount, details);

        row.onclick = () => showTransactionDetails(transaction);

        row.onkeydown = event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                showTransactionDetails(transaction);
            }
        };

        $("history").append(row);
    });

    $("profileEmail").textContent = data.email || "Prototype account";
}


// TRANSACTION DETAILS

function showTransactionDetails(transaction) {

    $("transactionTitle").textContent = transaction.title;

    const container = $("transactionDetails");
    container.innerHTML = "";

    const details = [
        ["Transaction", transaction.title],
        ["Reference", transaction.id],
        ["Amount", money(transaction.amount)],
        ["Date", transaction.date
            ? new Date(transaction.date).toLocaleString()
            : "Not available"],
        ["Status", transaction.status],
        ["Recipient", transaction.recipient || "Not applicable"],
        ["Bank", transaction.bank || "Not applicable"],
        ["Country", transaction.country || "Not applicable"],
        ["Account / IBAN", transaction.iban || "Not applicable"],
        ["SWIFT / BIC", transaction.bic || "Not applicable"],
        ["Address", transaction.address || "Not applicable"],
        ["Description", transaction.purpose || "Not applicable"],
        ["Balance reversal", transaction.reversed ? "Restored" : "Not applicable"]
    ];

    details.forEach(([label, value]) => {

        const row = document.createElement("div");
        row.className = "detail-row";

        const first = document.createElement("span");
        const second = document.createElement("span");

        first.textContent = label;
        second.textContent = value;

        row.append(first, second);

        container.append(row);
    });

    $("transactionModal").classList.remove("hide");
}

$("closeTransaction").onclick = () => {
    $("transactionModal").classList.add("hide");
};


// AUTHENTICATION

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


$("loginStart").onclick = () => auth("login");

$("signupStart").onclick = () => auth("signup");

$("switchMode").onclick = () => {
    auth(mode === "login" ? "signup" : "login");
};


$("authForm").onsubmit = event => {

    event.preventDefault();

    const email = $("email").value.trim().toLowerCase();
    const password = $("password").value;

    if (mode === "signup") {
        toast("Account registration is unavailable in your region.");
        return;
    }

    if (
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


// TRANSFER STEPS

function step(number) {

    ["s1", "s2", "s3", "loading", "submitted"]
        .forEach((id, index) => {
            $(id).classList.toggle("hide", index !== number - 1);
        });

    $("stepText").textContent =
        number < 4 ? `STEP ${number} OF 3` : "STATUS";

    $("bar").style.width =
        number === 1 ? "33%" :
        number === 2 ? "66%" :
        "100%";
}


// GENERAL NAVIGATION

document.querySelectorAll("[data-back]").forEach(button => {
    button.onclick = () => screen(button.dataset.back);
});

document.querySelectorAll("[data-toast]").forEach(button => {
    button.onclick = () => toast(button.dataset.toast);
});

$("swiftOpen").onclick = () => {
    screen("swift");
    step(1);
};


// RECIPIENT DETAILS

$("recipientForm").onsubmit = event => {

    event.preventDefault();

    recipient = {
        name: $("recipient").value.trim(),
        bank: $("bank").value.trim(),
        country: $("country").value.trim(),
        iban: $("iban").value.trim(),
        bic: $("bic").value.trim(),
        address: $("address").value.trim(),
        purpose: $("purpose").value.trim()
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


// EDIT RECIPIENT

$("edit").onclick = () => step(1);


// AMOUNT VALIDATION

$("toPin").onclick = () => {

    const amount = Number($("amount").value);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > data.balance
    ) {
        toast("Enter a valid amount within the available balance.");
        return;
    }

    step(3);
};


// RESTORE EXPIRED TRANSACTIONS

function processExpiredTransactions() {

    let changed = false;

    data.transactions.forEach(transaction => {

        if (
            transaction.status === "UNDER REVIEW " &&
            transaction.failAt &&
            Date.now() >= transaction.failAt &&
            !transaction.reversed
        ) {

            transaction.status = "FAILED";

            data.balance += Math.abs(transaction.amount);

            transaction.reversed = true;
            transaction.failedAt = new Date().toISOString();

            changed = true;
        }
    });

    if (changed) {
        save();
        render();
    }
}


// TRANSFER SUBMISSION

$("submit").onclick = () => {

    if ($("pin").value !== LOGIN_PIN) {
        $("pinError").textContent = "Incorrect transaction PIN.";
        return;
    }

    $("pinError").textContent = "";

    const amount = Number($("amount").value);

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > data.balance
    ) {
        toast("Insufficient available balance.");
        step(2);
        return;
    }

    step(4);

    setTimeout(() => {

        const reference =
            "SWIFT-" +
            Math.random().toString(36).slice(2, 8).toUpperCase();

        const now = Date.now();

        const transaction = {

            id: reference,

            title: "International SWIFT transfer",

            detail: " transfer to " + recipient.name,

            amount: -amount,

            status: "UNDER REVIEW ",

            recipient: recipient.name,
            bank: recipient.bank,
            country: recipient.country,
            iban: recipient.iban,
            bic: recipient.bic,
            address: recipient.address,
            purpose: recipient.purpose,

            date: new Date(now).toISOString(),

            failAt: now + (30 * 60 * 1000),

            reversed: false
        };


        // Deduct the simulated balance.

        data.balance -= amount;

        data.transactions.push(transaction);

        save();
        render();


        $("submittedInfo").textContent =
            money(amount) + " · " + reference;

        step(5);


        // Schedule simulated failure and balance reversal.

        if (timer) clearTimeout(timer);

        timer = setTimeout(() => {

            processExpiredTransactions();

            $("modal").classList.remove("hide");

        }, 30 * 60 * 1000);

    }, 1500);
};


// DASHBOARD AND PROFILE

$("home").onclick = () => screen("dashboard");

$("dismiss").onclick = () => {
    $("modal").classList.add("hide");
};

$("profileOpen").onclick = () => screen("profile");

$("profileNav").onclick = () => screen("profile");

$("logout").onclick = () => {
    screen("welcome");
};


// INITIAL APPLICATION STATE

processExpiredTransactions();

render();

screen("welcome");
