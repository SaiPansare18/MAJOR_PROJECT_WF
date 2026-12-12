
const searchBox = document.getElementById("searchBox");
const sortSelect = document.getElementById("sortSelect");
const tableBody = document.getElementById("tableBody");
const message = document.getElementById("message");
const detailsBox = document.getElementById("detailsBox");
const compareBox = document.getElementById("compareBox");


let allPlans = [];        
let minPrice = 0;         
let cheapestPlan = null;  


async function loadPlans() {
    try {
        
        let response = await fetch("broadband.json");

        if (response.ok === false) {
            throw new Error("File not found");
        }

        allPlans = await response.json();

        
        let prices = allPlans.map(function (plan) {
            return plan.price;
        });

        
        minPrice = Math.min(...prices);

       
        cheapestPlan = allPlans.filter(function (plan) {
            return plan.price === minPrice;
        })[0];

        showPlans();
    } catch (error) {
        
        message.textContent = "Sorry, the plans could not be loaded. Please run this page using Live Server.";
    }
}


function ottText(plan) {
    if (plan.ott.length === 0) {
        return "None";
    }
    return plan.ott.join(", ");
}


function pricePerMbps(plan) {
    return plan.price / plan.speed;
}


function showPlans() {
    let searchText = searchBox.value.toLowerCase().trim();
    let sortType = sortSelect.value;

    let list = allPlans.filter(function (plan) {
        return plan.name.toLowerCase().includes(searchText);
    });

    
    if (sortType === "speed") {
        list.sort(function (a, b) {
            return b.speed - a.speed;     
        });
    } else if (sortType === "price") {
        list.sort(function (a, b) {
            return a.price - b.price;    
        });
    }

    // nothing matched
    if (list.length === 0) {
        tableBody.innerHTML = "";
        message.textContent = "No records found";
        return;
    }
    message.textContent = "";

  
    let rowsHTML = list.map(function (plan) {
        let rowClass = "";
        if (plan.price === minPrice) {
            rowClass = "cheapest";
        }

        return '<tr class="' + rowClass + '">' +
            '<td>' + plan.name + '</td>' +
            '<td>' + plan.speed + '</td>' +
            '<td>&#8377;' + plan.price + '</td>' +
            '<td>' + plan.data + '</td>' +
            '<td>' + ottText(plan) + '</td>' +
            '</tr>';
    });

    tableBody.innerHTML = rowsHTML.join("");


    let rows = tableBody.querySelectorAll("tr");
    for (let i = 0; i < rows.length; i++) {
        rows[i].addEventListener("click", function () {
            showDetails(list[i]);
        });

       
        rows[i].addEventListener("dblclick", function () {
            comparePlan(list[i]);
        });
    }
}


function showDetails(plan) {
    detailsBox.innerHTML = '<h3>Plan Details</h3>' +
        '<p><b>Plan:</b> ' + plan.name + '</p>' +
        '<p><b>Speed:</b> ' + plan.speed + ' Mbps</p>' +
        '<p><b>Price:</b> &#8377;' + plan.price + ' per month</p>' +
        '<p><b>Data limit:</b> ' + plan.data + '</p>' +
        '<p><b>OTT apps:</b> ' + ottText(plan) + '</p>' +
        '<p><b>Price per Mbps:</b> &#8377;' + pricePerMbps(plan).toFixed(2) + '</p>';
}

function comparePlan(plan) {
    
    if (plan.name === cheapestPlan.name) {
        compareBox.innerHTML = '<h3>Comparison</h3>' +
            '<p><b>' + plan.name + '</b> is already the cheapest plan.</p>';
        return;
    }

    let priceDiff = plan.price - cheapestPlan.price;
    let speedDiff = plan.speed - cheapestPlan.speed;
    let ppm1 = pricePerMbps(plan);
    let ppm2 = pricePerMbps(cheapestPlan);

   
    let speedText = "";
    if (speedDiff > 0) {
        speedText = "It is " + speedDiff + " Mbps faster";
    } else if (speedDiff < 0) {
        speedText = "It is " + (-speedDiff) + " Mbps slower";
    } else {
        speedText = "It has the same speed";
    }

    let valueText = "";
    if (ppm1 < ppm2) {
        valueText = plan.name + " gives better value per Mbps.";
    } else if (ppm1 > ppm2) {
        valueText = cheapestPlan.name + " gives better value per Mbps.";
    } else {
        valueText = "Both give the same value per Mbps.";
    }

    compareBox.innerHTML = '<h3>Comparison</h3>' +
        '<table>' +
        '<tr><th></th><th>' + plan.name + '</th><th>' + cheapestPlan.name + ' (cheapest)</th></tr>' +
        '<tr><td>Speed</td><td>' + plan.speed + ' Mbps</td><td>' + cheapestPlan.speed + ' Mbps</td></tr>' +
        '<tr><td>Price</td><td>&#8377;' + plan.price + '</td><td>&#8377;' + cheapestPlan.price + '</td></tr>' +
        '<tr><td>Price per Mbps</td><td>&#8377;' + ppm1.toFixed(2) + '</td><td>&#8377;' + ppm2.toFixed(2) + '</td></tr>' +
        '<tr><td>Data limit</td><td>' + plan.data + '</td><td>' + cheapestPlan.data + '</td></tr>' +
        '<tr><td>OTT apps</td><td>' + ottText(plan) + '</td><td>' + ottText(cheapestPlan) + '</td></tr>' +
        '</table>' +
        '<p>It costs &#8377;' + priceDiff + ' more per month. ' + speedText + '. ' + valueText + '</p>';
}


searchBox.addEventListener("input", showPlans);     
sortSelect.addEventListener("change", showPlans);   

loadPlans();