const cells = document.querySelectorAll(".cell");
const statusText = document.querySelector("#statusText");
const restartBtn = document.querySelector("#restartBtn");
const timerText = document.querySelector("#timer");
const winConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];
let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = false;
let timer = null;
let timeLeft = 5;
//asdf
initializeGame();

statusText.textContent = `Spelare1 börjar`;

function initializeGame(){
 
    cells.forEach(cell => cell.addEventListener("click", cellClicked));
    restartBtn.addEventListener("click", restartGame);
    statusText.textContent = `${currentPlayer}'s turn`;
    running = false;

    getNick();
    getColor();
}


function getNick() {
    const nick1 = document.getElementById('nick1').value;
    const nick2 = document.getElementById('nick2').value;
    return [nick1, nick2];
  }
  


function getColor() {
    const color1 = document.querySelector("#color1").value;
    const color2 = document.querySelector("#color2").value;
    return [ `rgb(${color1})`, `rgb(${color2})` ];
  }

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timerText.textContent = `Tid kvar: ${timeLeft}s`;
        if (timeLeft <= 0) {
            clearInterval(timer);
            running = false;
            statusText.textContent = "Tiden är slut!";
        }
    }, 1000);
}

function cellClicked(){
    const cellIndex = this.getAttribute("data-id");

    if(options[cellIndex] != "" || !running){
        return statusText.textContent = "Fyll i namnen";
    }

    if (timer === null) {
        startTimer();
    }

    updateCell(this, cellIndex);
    checkWinner();
    statusText.textContent = `${document.getElementById(currentPlayer).value}'s turn`;
}

function updateCell(cell, index){
    options[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    cell.style.color = (currentPlayer === "X") ? color1.value : color2.value;
}


function changePlayer(){
    currentPlayer = (currentPlayer == "X") ? "O" : "X";
    const playerName = (currentPlayer === "X") ? getNick()[0] : getNick()[1];
    statusText.textContent = `${playerName}'s tur`;
}

function checkWinner(){
    let roundWon = false;

    for(let i = 0; i < winConditions.length; i++){
        const condition = winConditions[i];
        const cellA = options[condition[0]];
        const cellB = options[condition[1]];
        const cellC = options[condition[2]];

        if(cellA == "" || cellB == "" || cellC == ""){
            continue;
        }
        if(cellA == cellB && cellB == cellC){
            roundWon = true;
            break;
        }
    }

    if(roundWon){
        statusText.textContent = `Vinnare: ${(currentPlayer === "X") ? getNick()[0] : getNick()[1]}! `;
        running = false;
        clearInterval(timer);
    }
    else if(!options.includes("")){
        statusText.textContent = `Oavgjort!`;
        running = false;
        clearInterval(timer);
    }
    else{
        changePlayer();
    }
}

function restartGame(){
    currentPlayer = "X";
    options = ["", "", "", "", "", "", "", "", ""];
    statusText.textContent = `Spelare1 börjar`;
    cells.forEach(cell => cell.textContent = "");
    running = true;
    clearInterval(timer);
    timer = null;
    timeLeft = 5;
    timerText.textContent = `Tid kvar: ${timeLeft}s`;
}
