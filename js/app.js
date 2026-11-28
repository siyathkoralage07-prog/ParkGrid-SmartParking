/* api mode and demo records */
let apiMode = "demo";
let apiBaseUrl = "https://freeprojectapi.gerasim.in/api";
let currentOperator = null;

let demoClients = [
    { clientId: 1, clientName: "Lanka Metro Parking Ltd" },
    { clientId: 2, clientName: "Southern Expressway Hubs" }
];

let demoSites = [
    { siteId: 101, clientId: 1, siteName: "Panadura City Plaza", city: "Panadura" },
    { siteId: 102, clientId: 1, siteName: "Colombo World Trade Tower", city: "Colombo" },
    { siteId: 201, clientId: 2, siteName: "Gelanigama Interchange Lot", city: "Bandaragama" }
];

let demoFloors = [
    { floorId: 1001, siteId: 101, floorName: "Ground Level - Main Wing", totalSpots: 8 },
    { floorId: 1002, siteId: 101, floorName: "Level 01 - Roof Deck", totalSpots: 6 },
    { floorId: 1003, siteId: 102, floorName: "Basement B1 - Executive", totalSpots: 10 },
    { floorId: 2001, siteId: 201, floorName: "Zone A - Highway Bay", totalSpots: 8 }
];

let demoParkings = [
    {
        parkingId: 5001,
        clientId: 1,
        siteId: 101,
        floorId: 1001,
        vehicleNo: "WP CAB-4821",
        vehicleType: "Car",
        slotNo: "B-02",
        driverPhone: "077-4512890",
        inTime: "2026-11-28 08:45",
        outTime: null,
        amount: 0,
        status: "Active"
    },
    {
        parkingId: 5002,
        clientId: 1,
        siteId: 101,
        floorId: 1001,
        vehicleNo: "WP KX-9104",
        vehicleType: "SUV",
        slotNo: "B-05",
        driverPhone: "071-9923410",
        inTime: "2026-11-28 09:15",
        outTime: null,
        amount: 0,
        status: "Active"
    },
    {
        parkingId: 5003,
        clientId: 1,
        siteId: 101,
        floorId: 1001,
        vehicleNo: "WP BAA-1120",
        vehicleType: "Bike",
        slotNo: "B-01",
        driverPhone: "076-3318902",
        inTime: "2026-11-28 07:30",
        outTime: "2026-11-28 09:00",
        amount: 160,
        status: "Exited"
    }
];

/* dom element references */
const btnModeDemo = document.getElementById("btnModeDemo");
const btnModeLive = document.getElementById("btnModeLive");
const apiStatusDot = document.getElementById("apiStatusDot");
const baseUrlInput = document.getElementById("baseUrlInput");
const btnSaveApiUrl = document.getElementById("btnSaveApiUrl");
const alertBanner = document.getElementById("alertBanner");

const selectClient = document.getElementById("selectClient");
const selectSite = document.getElementById("selectSite");
const selectFloor = document.getElementById("selectFloor");

const statTotalSpots = document.getElementById("statTotalSpots");
const statOccupiedSpots = document.getElementById("statOccupiedSpots");
const statFreeSpots = document.getElementById("statFreeSpots");
const statRevenue = document.getElementById("statRevenue");
const floorMapTitle = document.getElementById("floorMapTitle");
const slotGridContainer = document.getElementById("slotGridContainer");

const checkInForm = document.getElementById("checkInForm");
const inputVehicleNo = document.getElementById("inputVehicleNo");
const inputVehicleType = document.getElementById("inputVehicleType");
const inputSlotNo = document.getElementById("inputSlotNo");
const inputDriverPhone = document.getElementById("inputDriverPhone");

const parkingTableBody = document.getElementById("parkingTableBody");
const searchParkingInput = document.getElementById("searchParkingInput");

const addSiteForm = document.getElementById("addSiteForm");
const addFloorForm = document.getElementById("addFloorForm");
const operatorLoginForm = document.getElementById("operatorLoginForm");
const authBtnLabel = document.getElementById("authBtnLabel");

/* alert and time helpers */
function showAlert(type, message) {
    alertBanner.innerHTML =
        '<div class="alert alert-' + type + ' alert-dismissible fade show py-2 px-3 mb-0 yellow-alert" role="alert">' +
            '<strong>' + message + '</strong>' +
            '<button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>' +
        '</div>';
}

function getCurrentTimeStr() {
    const now = new Date();
    return now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0") + " " +
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");
}

function setApiMode(mode) {
    apiMode = mode;
    if (mode === "live") {
        apiStatusDot.classList.add("live");
        btnModeLive.classList.add("active");
        btnModeDemo.classList.remove("active");
    } else {
        apiStatusDot.classList.remove("live");
        btnModeDemo.classList.add("active");
        btnModeLive.classList.remove("active");
    }
    loadClients();
}

/* api wrapper with demo fallback */
function callParkingApi(endpoint, method, payload) {
    if (apiMode === "live") {
        const options = {
            method: method,
            headers: { "Content-Type": "application/json" }
        };
        if (payload && method !== "GET") {
            options.body = JSON.stringify(payload);
        }

        return fetch(apiBaseUrl + "/SmartParking/" + endpoint, options)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("HTTP Status " + response.status);
                }
                return response.json();
            })
            .catch(function (error) {
                showAlert("warning", "Live API unreachable (" + error.message + "). Switched back to Demo mode.");
                setApiMode("demo");
                return handleDemoEndpoint(endpoint, payload);
            });
    }

    return new Promise(function (resolve) {
        resolve(handleDemoEndpoint(endpoint, payload));
    });
}

function handleDemoEndpoint(endpoint, payload) {
    if (endpoint === "login") {
        return {
            result: true,
            message: "Operator authenticated successfully.",
            data: { userId: 1, userName: payload.userName, role: "Operator" }
        };
    }

    if (endpoint === "GetAllClients") {
        return { result: true, message: "Clients loaded", data: demoClients };
    }

    if (endpoint.indexOf("GetSitesByClientId") === 0) {
        const clientId = parseInt(endpoint.split("=")[1], 10);
        const sites = demoSites.filter(function (s) {
            return s.clientId === clientId;
        });
        return { result: true, message: "Sites loaded", data: sites };
    }

    if (endpoint.indexOf("GetFloorsBySiteId") === 0) {
        const siteId = parseInt(endpoint.split("=")[1], 10);
        const floors = demoFloors.filter(function (f) {
            return f.siteId === siteId;
        });
        return { result: true, message: "Floors loaded", data: floors };
    }

    if (endpoint === "GetAllParking") {
        return { result: true, message: "Parking records loaded", data: demoParkings };
    }

    if (endpoint === "AddParking") {
        const newRecord = {
            parkingId: 5001 + demoParkings.length,
            clientId: payload.clientId,
            siteId: payload.siteId,
            floorId: payload.floorId,
            vehicleNo: payload.vehicleNo,
            vehicleType: payload.vehicleType,
            slotNo: payload.slotNo,
            driverPhone: payload.driverPhone,
            inTime: getCurrentTimeStr(),
            outTime: null,
            amount: 0,
            status: "Active"
        };
        demoParkings.unshift(newRecord);
        return { result: true, message: "Vehicle " + payload.vehicleNo + " parked in bay " + payload.slotNo + ".", data: newRecord };
    }

    if (endpoint === "MarExit") {
        let exitedRecord = null;
        const rates = { Car: 150, SUV: 200, Bike: 80 };

        for (let i = 0; i < demoParkings.length; i++) {
            if (demoParkings[i].parkingId === payload.parkingId) {
                demoParkings[i].status = "Exited";
                demoParkings[i].outTime = getCurrentTimeStr();
                demoParkings[i].amount = rates[demoParkings[i].vehicleType] || 150;
                exitedRecord = demoParkings[i];
                break;
            }
        }
        return {
            result: true,
            message: "Vehicle exited. Fee collected: Rs. " + (exitedRecord ? exitedRecord.amount : 150),
            data: exitedRecord
        };
    }

    if (endpoint.indexOf("DeleteParking") === 0) {
        const id = parseInt(endpoint.split("=")[1], 10);
        demoParkings = demoParkings.filter(function (p) {
            return p.parkingId !== id;
        });
        return { result: true, message: "Parking record #" + id + " deleted.", data: null };
    }

    if (endpoint === "AddClientSite") {
        const newSite = {
            siteId: 100 + demoSites.length + 1,
            clientId: payload.clientId,
            siteName: payload.siteName,
            city: payload.city
        };
        demoSites.push(newSite);
        demoFloors.push({
            floorId: 1000 + demoFloors.length + 1,
            siteId: newSite.siteId,
            floorName: "Ground Level - Bay A",
            totalSpots: 8
        });
        return { result: true, message: "Site '" + payload.siteName + "' created.", data: newSite };
    }

    if (endpoint === "AddFloor") {
        const newFloor = {
            floorId: 1000 + demoFloors.length + 1,
            siteId: payload.siteId,
            floorName: payload.floorName,
            totalSpots: payload.totalSpots
        };
        demoFloors.push(newFloor);
        return { result: true, message: "Floor '" + payload.floorName + "' added.", data: newFloor };
    }

    return { result: false, message: "Unknown endpoint", data: null };
}

/* load dropdowns and floor data */
function loadClients() {
    callParkingApi("GetAllClients", "GET").then(function (res) {
        if (!res.result) return;
        const list = res.data || [];
        selectClient.innerHTML = "";

        for (let i = 0; i < list.length; i++) {
            const opt = document.createElement("option");
            opt.value = list[i].clientId;
            opt.textContent = list[i].clientName;
            selectClient.appendChild(opt);
        }

        if (list.length > 0) {
            loadSites(parseInt(selectClient.value, 10));
        }
    });
}

function loadSites(clientId) {
    callParkingApi("GetSitesByClientId?clientId=" + clientId, "GET").then(function (res) {
        if (!res.result) return;
        const list = res.data || [];
        selectSite.innerHTML = "";

        for (let i = 0; i < list.length; i++) {
            const opt = document.createElement("option");
            opt.value = list[i].siteId;
            opt.textContent = list[i].siteName + " (" + list[i].city + ")";
            selectSite.appendChild(opt);
        }

        if (list.length > 0) {
            loadFloors(parseInt(selectSite.value, 10));
        } else {
            selectFloor.innerHTML = "";
            renderFloorGrid();
        }
    });
}

function loadFloors(siteId) {
    callParkingApi("GetFloorsBySiteId?siteId=" + siteId, "GET").then(function (res) {
        if (!res.result) return;
        const list = res.data || [];
        selectFloor.innerHTML = "";

        for (let i = 0; i < list.length; i++) {
            const opt = document.createElement("option");
            opt.value = list[i].floorId;
            opt.setAttribute("data-spots", list[i].totalSpots || 8);
            opt.textContent = list[i].floorName + " (" + (list[i].totalSpots || 8) + " Bays)";
            selectFloor.appendChild(opt);
        }

        refreshParkingData();
    });
}

function refreshParkingData() {
    callParkingApi("GetAllParking", "GET").then(function (res) {
        if (!res.result) return;
        const allRecords = res.data || [];
        renderFloorGrid(allRecords);
        renderParkingTable(allRecords);
    });
}

/* render floor bays and log table */
function renderFloorGrid(allRecords) {
    const records = allRecords || demoParkings;
    const selectedFloorId = parseInt(selectFloor.value, 10);
    const selectedOption = selectFloor.options[selectFloor.selectedIndex];
    const totalBays = selectedOption ? parseInt(selectedOption.getAttribute("data-spots"), 10) : 8;
    const floorLabel = selectedOption ? selectedOption.textContent : "Selected Floor";

    floorMapTitle.textContent = floorLabel;
    slotGridContainer.innerHTML = "";

    const activeOnFloor = records.filter(function (r) {
        return r.floorId === selectedFloorId && r.status === "Active";
    });

    const occupiedMap = {};
    for (let i = 0; i < activeOnFloor.length; i++) {
        occupiedMap[activeOnFloor[i].slotNo] = activeOnFloor[i];
    }

    let occupiedCount = 0;

    for (let b = 1; b <= totalBays; b++) {
        const bayCode = "B-" + String(b).padStart(2, "0");
        const activeCar = occupiedMap[bayCode];
        const col = document.createElement("div");
        col.className = "col-6 col-sm-4 col-md-3";

        if (activeCar) {
            occupiedCount++;
            col.innerHTML =
                '<div class="parking-bay occupied p-3 text-center" data-parking-id="' + activeCar.parkingId + '" data-plate="' + activeCar.vehicleNo + '">' +
                    '<div class="d-flex justify-content-between align-items-center mb-2">' +
                        '<span class="bay-code">' + bayCode + '</span>' +
                        '<span class="badge bg-dark text-warning">BUSY</span>' +
                    '</div>' +
                    '<i class="bi bi-car-front-fill fs-2 d-block mb-1"></i>' +
                    '<div class="fw-extrabold small mono-text">' + activeCar.vehicleNo + '</div>' +
                    '<small class="d-block mt-1 exit-hint">Click to Exit</small>' +
                '</div>';
        } else {
            col.innerHTML =
                '<div class="parking-bay free p-3 text-center" data-bay="' + bayCode + '">' +
                    '<div class="d-flex justify-content-between align-items-center mb-2">' +
                        '<span class="bay-code">' + bayCode + '</span>' +
                        '<span class="badge bg-success-subtle text-success">OPEN</span>' +
                    '</div>' +
                    '<i class="bi bi-plus-circle fs-2 d-block mb-1 text-ochre-dark"></i>' +
                    '<div class="fw-bold small text-ochre-dark">Available</div>' +
                    '<small class="d-block mt-1 text-ochre-dark">Click to Select</small>' +
                '</div>';
        }

        slotGridContainer.appendChild(col);
    }

    let totalCollected = 0;
    for (let j = 0; j < records.length; j++) {
        totalCollected += records[j].amount || 0;
    }

    statTotalSpots.textContent = totalBays;
    statOccupiedSpots.textContent = occupiedCount;
    statFreeSpots.textContent = totalBays - occupiedCount;
    statRevenue.textContent = "Rs. " + totalCollected;

    const freeBays = slotGridContainer.querySelectorAll(".parking-bay.free");
    for (let m = 0; m < freeBays.length; m++) {
        freeBays[m].addEventListener("click", function () {
            inputSlotNo.value = this.getAttribute("data-bay");
            inputVehicleNo.focus();
        });
    }

    const occupiedBays = slotGridContainer.querySelectorAll(".parking-bay.occupied");
    for (let k = 0; k < occupiedBays.length; k++) {
        occupiedBays[k].addEventListener("click", function () {
            const pId = parseInt(this.getAttribute("data-parking-id"), 10);
            const plate = this.getAttribute("data-plate");
            if (confirm("Process exit and calculate parking fee for " + plate + "?")) {
                processVehicleExit(pId);
            }
        });
    }
}

function renderParkingTable(allRecords) {
    const query = searchParkingInput.value.trim().toLowerCase();
    const filtered = allRecords.filter(function (r) {
        return r.vehicleNo.toLowerCase().includes(query) || r.slotNo.toLowerCase().includes(query);
    });

    parkingTableBody.innerHTML = "";

    for (let i = 0; i < filtered.length; i++) {
        const r = filtered[i];
        const statusBadge = r.status === "Active"
            ? '<span class="badge bg-warning text-dark">Active</span>'
            : '<span class="badge bg-secondary">Exited</span>';

        const exitButton = r.status === "Active"
            ? '<button type="button" class="btn btn-sm btn-bronze-pill me-1 btn-exit-row" data-id="' + r.parkingId + '">Exit</button>'
            : "";

        const tr = document.createElement("tr");
        tr.innerHTML =
            '<td class="mono-text fw-bold">#' + r.parkingId + '</td>' +
            '<td class="mono-text fw-extrabold">' + r.vehicleNo + '</td>' +
            '<td>' + r.vehicleType + '</td>' +
            '<td class="mono-text">' + r.slotNo + '</td>' +
            '<td class="small">' + r.inTime + '</td>' +
            '<td>' + statusBadge + '</td>' +
            '<td class="mono-text fw-bold">Rs. ' + r.amount + '</td>' +
            '<td class="text-end">' +
                exitButton +
                '<button type="button" class="btn btn-sm btn-danger btn-del-row" data-id="' + r.parkingId + '"><i class="bi bi-trash"></i></button>' +
            '</td>';

        parkingTableBody.appendChild(tr);
    }

    const exitBtns = parkingTableBody.querySelectorAll(".btn-exit-row");
    for (let j = 0; j < exitBtns.length; j++) {
        exitBtns[j].addEventListener("click", function () {
            processVehicleExit(parseInt(this.getAttribute("data-id"), 10));
        });
    }

    const delBtns = parkingTableBody.querySelectorAll(".btn-del-row");
    for (let k = 0; k < delBtns.length; k++) {
        delBtns[k].addEventListener("click", function () {
            const id = parseInt(this.getAttribute("data-id"), 10);
            callParkingApi("DeleteParking?id=" + id, "POST").then(function (res) {
                if (res.result) {
                    showAlert("warning", res.message);
                    refreshParkingData();
                }
            });
        });
    }
}

function processVehicleExit(parkingId) {
    callParkingApi("MarExit", "POST", { parkingId: parkingId }).then(function (res) {
        if (res.result) {
            showAlert("success", res.message);
            refreshParkingData();
        }
    });
}

/* event listeners */
checkInForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const clientId = parseInt(selectClient.value, 10);
    const siteId = parseInt(selectSite.value, 10);
    const floorId = parseInt(selectFloor.value, 10);
    const vehicleNo = inputVehicleNo.value.trim().toUpperCase();
    const vehicleType = inputVehicleType.value;
    const slotNo = inputSlotNo.value.trim().toUpperCase();
    const driverPhone = inputDriverPhone.value.trim();

    const duplicate = demoParkings.some(function (p) {
        return p.floorId === floorId && p.slotNo === slotNo && p.status === "Active";
    });

    if (duplicate) {
        showAlert("danger", "Bay " + slotNo + " is already occupied on this floor. Choose an open bay.");
        return;
    }

    callParkingApi("AddParking", "POST", {
        clientId: clientId,
        siteId: siteId,
        floorId: floorId,
        vehicleNo: vehicleNo,
        vehicleType: vehicleType,
        slotNo: slotNo,
        driverPhone: driverPhone
    }).then(function (res) {
        if (res.result) {
            showAlert("success", res.message);
            checkInForm.reset();
            refreshParkingData();
        }
    });
});

addSiteForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const clientId = parseInt(selectClient.value, 10);
    const siteName = document.getElementById("newSiteName").value.trim();
    const city = document.getElementById("newSiteCity").value.trim();

    callParkingApi("AddClientSite", "POST", {
        clientId: clientId,
        siteName: siteName,
        city: city
    }).then(function (res) {
        if (res.result) {
            showAlert("success", res.message);
            addSiteForm.reset();
            loadSites(clientId);
        }
    });
});

addFloorForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const siteId = parseInt(selectSite.value, 10);
    const floorName = document.getElementById("newFloorName").value.trim();
    const totalSpots = parseInt(document.getElementById("newFloorCapacity").value, 10);

    callParkingApi("AddFloor", "POST", {
        siteId: siteId,
        floorName: floorName,
        totalSpots: totalSpots
    }).then(function (res) {
        if (res.result) {
            showAlert("success", res.message);
            addFloorForm.reset();
            loadFloors(siteId);
        }
    });
});

operatorLoginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const userName = document.getElementById("opUsername").value.trim();
    const password = document.getElementById("opPassword").value.trim();

    callParkingApi("login", "POST", { userName: userName, password: password }).then(function (res) {
        if (res.result) {
            currentOperator = res.data;
            authBtnLabel.textContent = currentOperator.userName;
            showAlert("success", res.message);
            const modalEl = document.getElementById("loginModal");
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        }
    });
});

btnModeDemo.addEventListener("click", function () {
    setApiMode("demo");
});

btnModeLive.addEventListener("click", function () {
    setApiMode("live");
});

btnSaveApiUrl.addEventListener("click", function () {
    apiBaseUrl = baseUrlInput.value.trim().replace(/\/$/, "");
    showAlert("info", "Base API URL updated to: " + apiBaseUrl);
});

selectClient.addEventListener("change", function () {
    loadSites(parseInt(this.value, 10));
});

selectSite.addEventListener("change", function () {
    loadFloors(parseInt(this.value, 10));
});

selectFloor.addEventListener("change", refreshParkingData);
searchParkingInput.addEventListener("input", refreshParkingData);

setApiMode("demo");