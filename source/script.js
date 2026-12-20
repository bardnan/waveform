const gridCanvas = document.getElementById("grid");
const gridCtx = gridCanvas.getContext("2d");

const waveCanvas = document.getElementById("plot");
const waveCtx = waveCanvas.getContext("2d");

const funcDisplayList = [document.getElementById("function1"), document.getElementById("function2"), document.getElementById("function3"), document.getElementById("function4")];

const maxAttempts = 4;

let scale = 20;

const stretchMax = 5;
const stretchMin = -stretchMax

const translateMax = 10;
const translateMin = -stretchMin

let waveIndex = 0;
let funcArr = [[1,1,1,1]];
let targetArr;
const targetArrPromise = genTargetFunction().then(functionArray => {
    targetArr = functionArray;
    return functionArray;
});

initializeSliderValues();

drawAxes();
drawWave(funcArr);

async function genTargetFunction() {
    const response = await fetch("http://localhost:8000/api/generateTarget", {
        method: "GET"
    })
    if (!response.ok) {
        throw new Error(`Target generation failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json()
    if (!Array.isArray(data[0])) {
        throw new Error("Target generation returned an invalid wave array");
    }
    return data[0]
}


function initializeSliderValues() {
    document.getElementById("ASlider").max = stretchMax;
    document.getElementById("ASlider").min = -stretchMax;
    document.getElementById("AValue").max = stretchMax;
    document.getElementById("AValue").min = -stretchMax;


    document.getElementById("BSlider").max = stretchMax;
    document.getElementById("BSlider").min = -stretchMax;
    document.getElementById("BValue").max = stretchMax;
    document.getElementById("BValue").min = -stretchMax;

    document.getElementById("CSlider").max = translateMax;
    document.getElementById("CSlider").min = -translateMax;
    document.getElementById("CValue").max = translateMax;
    document.getElementById("CValue").min = -translateMax;

    document.getElementById("DSlider").max = translateMax;
    document.getElementById("DSlider").min = -translateMax;
    document.getElementById("DValue").max = translateMax;
    document.getElementById("DValue").min = -translateMax;
}

const ASection = document.getElementById("ASection");
ASection.addEventListener("input", function (event) {
    syncInputs("ASlider", "AValue", event);
    let A = parseFloat(document.getElementById("ASlider").value);
    funcArr[waveIndex][0] = A
    drawWave(funcArr);
    enableElements(["targetViewButton"])
    disableElements(["combinedViewButton"])
})
const BSection = document.getElementById("BSection");
BSection.addEventListener("input", function (event) {
    syncInputs("BSlider", "BValue", event);
    let B = parseFloat(document.getElementById("BSlider").value);
    funcArr[waveIndex][1] = B
    drawWave(funcArr);
    enableElements(["targetViewButton"])
    disableElements(["combinedViewButton"])
})
const CSection = document.getElementById("CSection");
CSection.addEventListener("input", function (event) {
    syncInputs("CSlider", "CValue", event);
    let C = parseFloat(document.getElementById("CSlider").value);
    if (funcArr[waveIndex][2] == undefined) {
        funcArr[waveIndex].push(C)
    }
    else {
        funcArr[waveIndex][2] = C
    }
    drawWave(funcArr);
    enableElements(["targetViewButton"])
    disableElements(["combinedViewButton"])
})
const DSection = document.getElementById("DSection");
DSection.addEventListener("input", function (event) {
    syncInputs("DSlider", "DValue", event);
    let D = parseFloat(document.getElementById("DSlider").value);
    funcArr[waveIndex][3] = D
    drawWave(funcArr);
    enableElements(["targetViewButton"])
    disableElements(["combinedViewButton"])
})

function syncInputs(sliderName, valueName, evt) {
    document.getElementById(sliderName).value = parseFloat(evt.target.value).toFixed(2)
    if (evt.target.id == sliderName) {
        document.getElementById(valueName).value = evt.target.value;
    }
    else if (evt.target.id == valueName) {
        document.getElementById(sliderName).value = evt.target.value;
    }
}

function disableElements(elementIdArr) {
    for (let i = 0; i < elementIdArr.length; i++) {
        document.getElementById(elementIdArr[i]).disabled = true;
        document.getElementById(elementIdArr[i]).disabled;
    }
}
function enableElements(elementIdArr) {
    for (let i = 0; i < elementIdArr.length; i++) {
        document.getElementById(elementIdArr[i]).disabled = false;
    }
}

function updFuncStr(wave, strElementIndex) {
    //Asin(B(x-C)) + D
    let A = wave[0];
    let B = wave[1];
    let C = wave[2];
    let D = wave[3];

    let sent1 = "sin(";

    let sent2 = "(x − "
    if (C <= 0) {
        sent2 = "(x + ";
        C = C * -1;
    }
    else {
        sent2 = "(x − ";
    }


    let sent3 = ")) + ";
    if (D < 0) {
        sent3 = ")) − ";
        D = D * -1;
    }
    else {
        sent3 = ")) + ";
    }

    let funcString = A.toFixed(2) + sent1 + B.toFixed(2) + sent2 + C.toFixed(2) + sent3 + D.toFixed(2);
    funcDisplayList[strElementIndex].textContent = funcString;
    //funcStringElem.textContent = funcString;
}

//Viewing Options
document.getElementById("zoomSlider").addEventListener("input", async function (event) {
    scale = event.target.value;
    document.getElementById("zoomText").textContent = scale;
    if (document.getElementById("targetViewButton").disabled == true) {
        drawWave(await targetArrPromise);
    }
    else {
        drawWave(funcArr)
    }
})

document.getElementById("combinedViewButton").addEventListener("click", function () {
    enableElements(["targetViewButton"])
    disableElements(["combinedViewButton"])
    drawWave(funcArr);
})
document.getElementById("targetViewButton").addEventListener("click", async function () {
    enableElements(["combinedViewButton"])
    disableElements(["targetViewButton"])
    drawWave(await targetArrPromise);
})

//Submission
function refreshFunction(val) {
    /* A = val;
     B = val;
     C = val;
     D = val;
    */
    document.getElementById("ASlider").value = val;
    document.getElementById("AValue").value = val;

    document.getElementById("BSlider").value = val;
    document.getElementById("BValue").value = val;

    document.getElementById("CSlider").value = val;
    document.getElementById("CValue").value = val;

    document.getElementById("DSlider").value = val;
    document.getElementById("DValue").value = val;
}

document.getElementById("submitButton").addEventListener("click", async function () {
    await targetArrPromise;
    if (waveIndex < maxAttempts) {
        updFuncStr(funcArr[waveIndex], waveIndex)
        waveIndex += 1
        if ((waveIndex != maxAttempts)){
            funcArr.push([1, 1, 1, 1])
        }
        

        refreshFunction(1);
    }
    if (waveIndex == maxAttempts) {
        document.getElementById("submitButton").disabled = true;
        disableElements(["ASlider", "AValue", "BSlider", "BValue", "CSlider", "CValue", "DSlider", "DValue", "submitButton"]);
        refreshFunction(0);
        const scoreDisplay = document.getElementById("scoreDisplay");
       // scoreDisplay.textContent = `Similarity score: ${calculateSimilarityScore().toFixed(2)}%`;
        scoreDisplay.hidden = false;
    }
    console.log(funcArr)
    console.log(maxAttempts)
    drawWave(funcArr);
})

function drawGrid() {
    let cellSize = 25


    gridCtx.beginPath();
    gridCtx.strokeStyle = "rgb(0, 100, 0)";
    gridCtx.lineWidth = 2;

    for (let x = 0; x <= gridCanvas.width; x += cellSize) {
        gridCtx.moveTo(x, 0);
        gridCtx.lineTo(x, gridCanvas.height);
    }

    for (let y = 0; y <= gridCanvas.height; y += cellSize) {
        gridCtx.moveTo(0, y);
        gridCtx.lineTo(gridCanvas.width, y);
    }

    gridCtx.stroke();
}


function drawAxes() {
    waveCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
    drawGrid();
    gridCtx.lineWidth = 2;

    gridCtx.beginPath();
    gridCtx.strokeStyle = "rgb(0,0, 255)";
    gridCtx.moveTo(gridCanvas.width / 2, 0);
    gridCtx.lineTo(gridCanvas.width / 2, gridCanvas.height + 100);
    gridCtx.stroke();

    gridCtx.beginPath();
    gridCtx.strokeStyle = "rgb(255,0,0)"
    gridCtx.moveTo(0, gridCanvas.height / 2);
    gridCtx.lineTo(gridCanvas.width + 100, gridCanvas.height / 2);
    gridCtx.stroke();
}


//CONVERT WAVE INTO A SEPARATE OBJECT BUT DON'T CHANGE THE UNDERLYING LOGIC
function calculateWaveValue(func, plotX) {
    let plotY = 0;
    for (const wave of func) {
        plotY += wave[0] * Math.sin(wave[1] * (plotX - (wave[2] + waveCanvas.width / 2))) - wave[3];
    }
    return plotY;
}

function calculateSimilarityScore() {
    const sampleCount = waveCanvas.width + 1;
    const combinedFunctions = [[A, B, C, D], ...funcArr];
    let totalDifference = 0;
    let targetMin = Infinity;
    let targetMax = -Infinity;

    for (let x = 0; x < sampleCount; x++) {
        const plotX = x / scale;
        const targetValue = calculateWaveValue(targetArr, plotX);
        const combinedValue = calculateWaveValue(combinedFunctions, plotX);

        totalDifference += Math.abs(targetValue - combinedValue);
        targetMin = Math.min(targetMin, targetValue);
        targetMax = Math.max(targetMax, targetValue);
    }

    const targetRange = targetMax - targetMin;
    if (targetRange === 0) {
        return totalDifference === 0 ? 100 : 0;
    }

    const averageDifference = totalDifference / sampleCount;
    return Math.max(0, Math.min(100, (1 - averageDifference / targetRange) * 100));
}

//REWRITE DRAWWAVE IN ORDER TO MAKE IT SO THAT YOU PUT A LIST OF WAVES INSTEAD 
//AND IT ADDS ALL OF THEM TO REDUCE THE NUMBER OF FUNCTIONS
function drawWave(functionArray) {
    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    waveCtx.beginPath();
    waveCtx.strokeStyle = "rgb(0, 255, 0)";

    for (let x = 0; x <= waveCanvas.width; x++) {
        let plotX = x / scale;
        let plotY = calculateWaveValue(functionArray, plotX);
        let y = scale * plotY + waveCanvas.height / 2;
        waveCtx.lineTo(x, y);
    }

    waveCtx.lineWidth = 2.5;
    waveCtx.stroke();
}