const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const sizeInput = document.querySelector("#size");
const colorInput = document.querySelector("#color");

const buttons = {
    draw: document.querySelector("#draw"),
    erase: document.querySelector("#erase"),
    stamp: document.querySelector("#stamp"),
    undo: document.querySelector("#undo"),
    clear: document.querySelector("#clear")
};

const BACKGROUND_COLOR = "#ffffff";
const MAX_HISTORY_STEPS = 30;

let currMode = "draw";
let isDrawing = false;
let history = [];

function FillCanvas()
{
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function SetMode(newMode) 
{
    currMode = newMode;

    buttons.draw.classList.toggle("active", newMode === "draw");
    buttons.erase.classList.toggle("active", newMode === "erase");
    buttons.stamp.classList.toggle("active", newMode === "stamp");
}

function GetPosition(event) 
{
    const rectangle = canvas.getBoundingClientRect();

    const x = (event.clientX - rectangle.left) * (canvas.width / rectangle.width);
    const y = (event.clientY - rectangle.top) * (canvas.height / rectangle.height);

    return { x, y };
}

function SaveToHistory() 
{
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));

    if (history.length > MAX_HISTORY_STEPS)
    {
        history.shift();
    }
}

function Undo()
{
    const prevVersion = history.pop();

    if (prevVersion)
    {
        ctx.putImageData(prevVersion, 0, 0);
    }
}

function Clear()
{
    SaveToHistory();
    FillCanvas();
}

function MakeStamp(x, y)
{
    const size = Number(sizeInput.value) * 5;
    ctx.fillStyle = colorInput.value;

    ctx.beginPath();

    ctx.moveTo(x, y - size / 2);
    ctx.lineTo(x + size / 2, y + size / 2);
    ctx.lineTo(x - size / 2, y + size / 2);

    ctx.closePath();
    ctx.fill();
}

function UseBrush() 
{
    ctx.lineWidth = Number(sizeInput.value);
    ctx.lineCap = 'round';
    ctx.strokeStyle = currMode === 'erase' ? BACKGROUND_COLOR : colorInput.value;
}

function StartDrawing(event)
{
    SaveToHistory();

    const { x, y } = GetPosition(event);

    if (currMode === "stamp")
    {
        MakeStamp(x, y);
        return;
    }

    canvas.setPointerCapture(event.pointerId);

    isDrawing = true;
    UseBrush();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.stroke();
}

function Draw(event)
{
    if (!isDrawing)
    {
        return;
    }

    const { x, y } = GetPosition(event);
    ctx.lineTo(x, y);
    ctx.stroke();
}

function StopDrawing(event)
{
    isDrawing = false;
}

buttons.draw.addEventListener('click', () => SetMode("draw"));
buttons.erase.addEventListener('click', () => SetMode("erase"));
buttons.stamp.addEventListener('click', () => SetMode("stamp"));
buttons.undo.addEventListener('click', () => Undo());
buttons.clear.addEventListener('click', () => Clear());

canvas.addEventListener('pointerdown', (event) => StartDrawing(event));
canvas.addEventListener('pointermove',(event) => Draw(event));
canvas.addEventListener('pointerup', () => StopDrawing());
canvas.addEventListener('pointercancel', () => StopDrawing());

FillCanvas();