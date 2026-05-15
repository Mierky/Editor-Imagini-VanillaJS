let image;
let canvas, context, W, H;

//selectie
let selected;
let start_x = 0, start_y = 0;
let isSelected = false;


//UPLOAD --------------------------------------------------------------
function uploadImage(e) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.addEventListener("load", function (e) {
        image.src = e.target.result;
    });
}

//SAVE --------------------------------------------------------------
function saveImage() {
    let a = document.createElement('a');
    a.download = "newImg.png";
    a.href = canvas.toDataURL();
    a.click();
}

//DESENARE ---------------------------------------------------------
function desenare() {
    context.clearRect(0, 0, W, H);
    let img_W = document.getElementById("img_W")
    let img_H = document.getElementById("img_H")

    if (img_W.value && img_H.value) {
        context.drawImage(image, 0, 0, Number(img_W.value), Number(img_H.value));
        selected = { x: 0, y: 0, width: Number(img_W.value), height: Number(img_H.value) };
    }
    else {
        context.drawImage(image, 0, 0, W, H);
        selected = { x: 0, y: 0, width: W, height: H };
    }
    //console.log(selected)
}


function aplicatie() {
    canvas = document.querySelector("canvas");
    context = canvas.getContext("2d");

    //Dim canvas
    const canvas_parent = canvas.parentElement;
    W = canvas.width = Math.round(canvas_parent.getBoundingClientRect().width);
    H = canvas.height = Math.round(canvas_parent.getBoundingClientRect().height);

    selected = { x: 0, y: 0, width: W, height: H };

    //Upload img
    const uploadBtn = document.querySelector("#uploadImage");
    image = document.createElement('img');
    uploadBtn.addEventListener("change", uploadImage);

    //Save img
    const saveBtn = document.querySelector("#savebtn");
    saveBtn.addEventListener("click", saveImage);

    //Desenare
    image.addEventListener("load", desenare);

    //Text
    const addTextBtn = document.querySelector("#text_add");
    addTextBtn.addEventListener("click", addText);

    //Select
    canvas.addEventListener("mousedown", mousedown);
    canvas.addEventListener("mouseup", mouseup);
    canvas.addEventListener('mousemove', mousemove);

    //Filters
    document.querySelector("#effect_negativ").addEventListener("click", filterNegativ);
    document.querySelector("#effect_old").addEventListener("click", filterOld);
    document.querySelector("#effect_red").addEventListener("click", filterRed);

    //RESET CANVAS
    document.querySelector("#reset").addEventListener("click", desenare);

    //Histograma
    generareHistograma();

    //Delete 
    const deleteBtn = document.querySelector("#img_delete");
    deleteBtn.addEventListener("click", function () {
        context.clearRect(selected.x, selected.y, selected.width, selected.height);
    });
}
aplicatie()


//TEXT -------------------------------------------------------------
function addText() {
    let text_content = document.getElementById("text_content").value;
    let text_color = document.getElementById("text_color").value;
    let text_size = document.getElementById("text_size").value;
    let text_x = document.getElementById("text_x").value;
    let text_y = document.getElementById("text_y").value;

    context.fillStyle = text_color;
    context.font = `${text_size}px Arial`;
    context.fillText(text_content, text_x, text_y);
}

//SELECT -------------------------------------------------------------
function setareCoordonate(x1, y1, x2, y2) {
    if (isSelected) {
        let x = Math.min(x1, x2);
        let y = Math.min(y1, y2);
        let w = Math.max(x1, x2) - Math.min(x1, x2);
        let h = Math.max(y1, y2) - Math.min(y1, y2);
        selected = { x: x, y: y, width: w, height: h };
    }
}

function mousedown(e) {
    isSelected = true;
    start_x = mx;
    start_y = my;
    setareCoordonate(start_x, start_y, mx, my);
}

function mouseup(e) {
    isSelected = false;
    generareHistograma();
}

function mousemove(e) {
    mx = Math.round(e.x - canvas.getBoundingClientRect().x);
    my = Math.round(e.y - canvas.getBoundingClientRect().y);
    setareCoordonate(start_x, start_y, mx, my);
}

//FILTRE ---------------------------------------------------------
function filterNegativ() {
    const imgData = context.getImageData(selected.x, selected.y, selected.width, selected.height);
    const v = imgData.data;

    for (let i = 0; i < v.length; i += 4) {
        v[i] = 255 - v[i];     
        v[i + 1] = 255 - v[i + 1];
        v[i + 2] = 255 - v[i + 2]; 
    }

    context.putImageData(imgData, selected.x, selected.y);
}

function filterOld() {
    const imgData = context.getImageData(selected.x, selected.y, selected.width, selected.height);
    const v = imgData.data;

    for (let i = 0; i < v.length; i += 4) {
        v[i] = v[i + 1] = v[i + 2] = 0.299 * v[i] + 0.587 * v[i+1] + 0.114 * v[i+2]
    }

    context.putImageData(imgData, selected.x, selected.y);
}

function filterRed() {
    const imgData = context.getImageData(selected.x, selected.y, selected.width, selected.height);
    const v = imgData.data;

    for (let i = 0; i < v.length; i += 4) {
        v[i + 1] = v[i + 2] = 0;
    }

    context.putImageData(imgData, selected.x, selected.y);
}

//HISTOGRAMA ---------------------------------------------------------
function generareHistograma() {
    const histCanvas = document.getElementById("histogramCanvas");
    const histContext = histCanvas.getContext("2d");

    const hist_W = histCanvas.width = 300;
    const hist_H = histCanvas.height = 150;

    histContext.clearRect(0, 0, hist_W, hist_H);

    const imageData = context.getImageData(selected.x, selected.y, selected.width, selected.height);
    const v = imageData.data;

    const red = new Array(256).fill(0);
    const green = new Array(256).fill(0);
    const blue = new Array(256).fill(0);

    for (let i = 0; i < v.length; i += 4) {
        red[v[i]]++;
        green[v[i + 1]]++;
        blue[v[i + 2]]++;
    }

    const hist_MaxH = hist_H / Math.max(...red, ...green, ...blue);
    const bar_W = hist_W / 256;

    const colors = [red, green, blue];
    const colorNames = ['red', 'green', 'blue'];

    colors.forEach((color, index) => {
        histContext.fillStyle = colorNames[index];
        for (let i = 0; i < 256; i++) {
            const bar_H = color[i] * hist_MaxH;
            histContext.fillRect(i * bar_W, hist_H - bar_H, bar_W, bar_H);
        }
    });

    requestAnimationFrame(generareHistograma);
}