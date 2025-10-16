"use strict";

// handelselyssnaren till window load
window.addEventListener("load", () => {

    //initialiserar det globala objektet med värden som förekommer i objektet 
    oGameData.initGlobalObject();

    // göm rutorna    
    document.querySelector("#game-area").classList.add('d-none');

    // visar checkbox som ger möjligheten att spela med timer 
    timerEnabled();

    // sätt validering på gång
    document.querySelector("#newGame").addEventListener("click", (event) => {

        event.preventDefault();
        validateForm();
    });
});

// deklarerar / initialiserar genskaper till Game objektet
let oGameData = {
    currentPlayer: null,
    playerOne: "X",
    playerTwo: "O",
    nickNamePlayerOne: null,
    nickNamePlayerTwo: null,
    colorPlayerOne: null,
    colorPlayerTwo: null,
    timerEnabled: false,
    timerId: null,

    // de här variablerna får INTE vara med i initGlobalObject
    cells: document.querySelectorAll("[data-id]"),
    errorMsg: document.querySelector("#errorMsg"),
    gameArea: document.querySelector("#game-area"),
    newGame: document.querySelector("#newGame"),
    winningCombinations: [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // vågrätt
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // lodrätt
    [0, 4, 8], [2, 4, 6] // diagonalt
    ],

    jumbotron: getJumbotronH1(),
    form: getForm(),
}

// källa: https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector för selektorer som $() istället för queryselector
// initialiserar egenskaper on window load
oGameData.initGlobalObject = function () {
    oGameData.gameField = Array('', '', '', '', '', '', '', '', '');
    oGameData.currentPlayer = oGameData.playerOne;
    oGameData.nickNamePlayerOne = document.querySelector("#nick1").value;
    oGameData.nickNamePlayerTwo = document.querySelector("#nick2").value;
    oGameData.colorPlayerOne = document.querySelector("#color1").value;
    oGameData.colorPlayerTwo = document.querySelector("#color2").value;
}

// oldie but goodie: https://stackoverflow.com/questions/256754/how-to-pass-arguments-to-addeventlistener-listener-function
// en wrapper-funktion nämnas så det kan läggas och tas bort vid behov
let execWrapper = function(e){
    let cell = e.target;
    e.stopPropagation();
    executeMove(cell);
}

// läggs eventListener som lyssnar på hela gameArea, 
oGameData.addGameAreaListener = function() {
    oGameData.gameArea.addEventListener("click", execWrapper, false);
}

// tas bort eventListener som lyssnar på hela gameArea, 
oGameData.removeGameAreaListener = function() {
    oGameData.gameArea.removeEventListener("click", execWrapper, false);
}

// sättar timer
function timerEnabled() {
    
    //Hämtar formuläret
    let form = oGameData.form;

    //Skapar en input med attributet checkbox och id:timerFive
    let checkbox = document.createElement('input');
    checkbox.setAttribute('type', 'checkbox');
    checkbox.setAttribute('id', 'timerFive');

    //Skapar en label till id:timerFive
    let label = document.createElement('label');
    label.setAttribute('for', 'timerFive');

    //Använder en textnod eftersom innerText, textContent, innerHTML och outerHTML får inte användas 
    let labelText = document.createTextNode('Vill du begränsa tiden till 5 sekunder per dag?');
    label.appendChild(labelText);

    /*
    Skapar en div för att hålla ihop checkboxen och labeln. 
    Eftersom css-koden gör att alla divs i form har "display:flex", vilket leder till ett stort mellanrum mellan checkboxen och labeln
    */
    let inputLabelContainer = document.createElement('div');
   
    // adderar lite CSS
    inputLabelContainer.setAttribute('class', 'timer-box');
    
    inputLabelContainer.appendChild(checkbox);
    inputLabelContainer.appendChild(label);

    //hämtar startaSpelet-knappen
    let newGameButton = document.getElementById('newGame');

    /*
    Gör en div som omsluter både "inputLabelContainer" och "newGameButton"
    Eftersom vi är ute efter utseendet i labb4-specen. Och utnyttjar den här CSS-koden:

    form > div{
    display: flex;  <------
    flex-flow: column nowrap;
    padding: 1.14rem 1rem;
    */
    let labb4Wrapper = document.createElement('div');
    labb4Wrapper.appendChild(inputLabelContainer);
    labb4Wrapper.appendChild(newGameButton);
     
    //Lägger till labb4Wrapper i formuläret
    form.appendChild(labb4Wrapper);
    
    // lägger en visuellt clocka för spelarna
    timeCounter.timeContainer.setAttribute('class', 'time-counter');
    timeCounter.timeBar.setAttribute('class', 'time-block');
    timeCounter.timeContainer.appendChild(timeCounter.timeBar);

    //lyssnar efter om checkboxen är i klickad
    checkbox.addEventListener("change", function () {
        oGameData.timerEnabled = this.checked;
    });
}

// skapar clockan objekt
let timeCounter = {
    timeContainer: document.createElement('div'),
    timeBar: document.createElement('div'), 
    intervalID: null,
    w: 99,
    
    // visar tidsspärr
    showTimeBar() {
        oGameData.gameArea.appendChild(timeCounter.timeContainer);
    },
    
    // gömmar tidsspärr
    hideTimeBar() {
        oGameData.gameArea.removeChild(timeCounter.timeContainer);
    },
    
    // kontrollera om interval är på gång och initierar vid behov
    startCountDown() {
        if(!timeCounter.intervalID){
            timeCounter.intervalID = setInterval(timeCounter.shrinkBar, 50);
        }
    },
    
    // återställer clockan 
    resetCountDown() {
        clearInterval(timeCounter.intervalID);
        timeCounter.timeBar.style.backgroundColor = 'limegreen';
        timeCounter.intervalID = null;
        timeCounter.w = 99;
    },
    
    // "animerar" tidsspärr
    shrinkBar() {
        timeCounter.w -= 1;
        timeCounter.timeBar.style.width = timeCounter.w + '%';
        if( timeCounter.w === 50) { timeCounter.timeBar.style.backgroundColor = 'orange'; }
        if( timeCounter.w === 20) { timeCounter.timeBar.style.backgroundColor = 'red'; }
    },
}

//utför funktionen changeplayer och startar om startTimer efter 5000ms om timerenabled är i checkad
function startTimer() {
    if (oGameData.timerEnabled) {
        clearTimeout(oGameData.timerId);
        timeCounter.showTimeBar();
        timeCounter.resetCountDown();
        timeCounter.startCountDown();
        oGameData.timerId = setTimeout(() => {
            changePlayer();
            timeCounter.resetCountDown();
            startTimer();
        }, 5000);
    }
}

// hämtar <form>
function getForm() {
    const form = document.getElementsByTagName('form');
    return form[0];
}

// hämtar h1 i jumbotron <div>
function getJumbotronH1() {
    const jumbotron = document.getElementsByClassName('jumbotron');
    const h1 = jumbotron[0].getElementsByTagName('h1');
    return h1[0];
}

//läser och returnerar nickname som skrivs in i respektive fält på id "nick1" & "nick2"
function getNick() {
    oGameData.nickNamePlayerOne = document.getElementById("nick1").value;
    oGameData.nickNamePlayerTwo = document.getElementById("nick2").value;
    return [oGameData.nickNamePlayerOne, oGameData.nickNamePlayerTwo];
}

//läser och returnerar färg som väljs i respektive rgb-fält på id "color1" & "color2"
function getColor() {
    oGameData.colorPlayerOne = document.getElementById("color1").value;
    oGameData.colorPlayerTwo = document.getElementById("color2").value;
    return [oGameData.colorPlayerOne, oGameData.colorPlayerTwo];
}

// validera att spelarnas data stämmer
function validateForm() {

    try {
        let nicks = getNick();
        let colors = getColor();

        if (nicks[0].length <= 4 || nicks[1].length <= 4) {
            throw "Nickname måste vara minst 5 tecken lång";
        }
        if (nicks[0] === nicks[1]) {
            throw "Namnen måste vara olika";
        }
        if (colors[0] === '#ffffff' || colors[1] === '#ffffff') {
            throw "Färgen får inte vara vit";
        }
        if (colors[0] === '#000000' || colors[1] === '#000000') {
            throw "Färgen får inte vara svart";
        }
        if (colors[0] === colors[1]) {
            throw "Färgerna får inte vara likadana";

        } else {
            initiateGame();
        }
    
    } catch (err) {
        oGameData.errorMsg.textContent = err;
    }
}

// initialiserar spelet efter form validering
function initiateGame() {

    // Göm formuläret 
    oGameData.form.className = 'd-none';
    
    // visa spelplanen
    oGameData.gameArea.classList.toggle('d-none');
        
    // Ta bort textinnehållet i elementet med id ”errorMsg”.
    oGameData.errorMsg.textContent = "";
    
    // Töm spelplanen
    oGameData.gameField = Array('', '', '', '', '', '', '', '', '');
    oGameData.cells.forEach(cell => {
        cell.textContent = '';
        cell.style.backgroundColor = "#ffffff";
    });
    
    // Deklarera de lokala variablerna ”playerChar” och ”playerName”
    let playerChar;
    let playerName;
    
    // Slumpa fram vilken spelare som skall göra första draget genom att:
    let slump = Math.random();
    
    // Om talet är mindre än 0.5 sätt:
    if (slump > 0.5) {
        playerChar = oGameData.playerOne;
        playerName = oGameData.nickNamePlayerOne;
        oGameData.currentPlayer = oGameData.playerOne;
    
    // Om talet är större eller lika med 0.5 sätt:
    } else if (slump <= 0.5) {
        playerChar = oGameData.playerTwo;
        playerName = oGameData.nickNamePlayerTwo;
        oGameData.currentPlayer = oGameData.playerTwo;
    
    } else{
        return;
    }
    
    // Ändra texten i h1-elementet 
    oGameData.jumbotron.textContent = "Aktuell spelare är " + playerChar + " där " + playerName + " är nickname på aktuell spelare.";

    // lägg eventListeners på gameArea
    oGameData.addGameAreaListener(); 

    // startar timer
    if(oGameData.timerEnabled === true){
        startTimer();
    } 
}

// hanterar ett klick på en cell i spelbrädet. Den kontrollerar om spelet är slut, om cellen redan är upptagen, uppdaterar cellen med den nuvarande spelarens markering, byter spelare och kontrollerar igen om spelet är slut.
function executeMove(cell) {

    // ta bor tidigare meddelande
    oGameData.errorMsg.textContent = "";

    // hämtar cellens position
    let index = cell.getAttribute("data-id");

    // kontrollera om cellen i frågan är redan använd
    if (oGameData.gameField[index] !== '') {
        oGameData.errorMsg.textContent = "Den här rutan är upptagen. Ta en annan!";
        return;
   
    } else{
        // kontrollera nuvarande spelaren och sätt backgroundColor
        updateCell(cell, index);
    }

    // kontrollera om spelet avslutar oavgjort, om spelet vanns av en spelare eller om spelet förtsätts
    if (oGameData.checkForGameOver() == 3) {
        
        // Visa meddelande om oavgjort
        oGameData.jumbotron.innerHTML = "Oavgjort!" + "<br>Spela igen?";
    
        // Visa formuläret 
        oGameData.gameArea.classList.toggle('d-none');
    
        // Gömmer spelplanen 
        oGameData.form.classList.toggle('d-none');
        
        // ta bort eventListeners på gameArea
        oGameData.removeGameAreaListener();
        
        // ta bort timer-clock vid behov
        if(oGameData.timerEnabled === true){
            timeCounter.hideTimeBar();
        }
        // återställer game-objekt
        oGameData.initGlobalObject();
      
    } else if (oGameData.checkForGameOver() > 0) {
        
        // visa meddelande om vinnare
        oGameData.jumbotron.innerHTML = "Vinnare: " + `${oGameData.currentPlayer === "X" ? oGameData.nickNamePlayerOne : oGameData.nickNamePlayerTwo}` + "!<br>Spela igen?";
        
        // Visa formuläret 
        oGameData.gameArea.classList.toggle('d-none');
        
        // Göm spelplanen 
        oGameData.form.classList.toggle('d-none');
        
        // ta bort eventListeners på gameArea
        oGameData.removeGameAreaListener();
        
        // ta bort timer-clock vid behov
        if(oGameData.timerEnabled === true){
            timeCounter.hideTimeBar();
        }
        // återställer game-objekt
        oGameData.initGlobalObject();
    
    } else{
        changePlayer();
    }
}

//uppdaterar spelområdesarrayen med den nuvarande spelarens markering, uppdaterar cellens symbol (X eller O), och sätter textens färg till den nuvarande spelarens valda färg.
function updateCell(cell, index) {
    oGameData.gameField[index] = oGameData.currentPlayer;
    cell.textContent = oGameData.currentPlayer;
    cell.style.backgroundColor = (oGameData.currentPlayer === "X") ? oGameData.colorPlayerOne : oGameData.colorPlayerTwo;
}

//byter den nuvarande spelaren mellan spelare ett och två, uppdaterar felmeddelandet för att visa vem som är nästa tur.
function changePlayer() {
    oGameData.currentPlayer = (oGameData.currentPlayer === oGameData.playerOne) ? oGameData.playerTwo : oGameData.playerOne;
    const playerName = (oGameData.currentPlayer === "X") ? oGameData.nickNamePlayerOne : oGameData.nickNamePlayerTwo;
    startTimer();
    
    oGameData.jumbotron.innerHTML = `${playerName}'s tur`;
}

//källhänvisning/inspiration: https://www.youtube.com/watch?v=AnmwHjpEhtA&t=308s
//kontrollerar om spelet är slut genom att iterera igenom alla möjliga vinstkombinationer. Om en spelare har vunnit, returnerar funktionen 1 för spelare ett och 2 för spelare två. Om det är oavgjort returnerar funktionen 3, annars returnerar den 0.
oGameData.checkForGameOver = function () {

    for (let i = 0; i < oGameData.winningCombinations.length; i++) {
        const [a, b, c] = oGameData.winningCombinations[i];
        if (oGameData.gameField[a] && oGameData.gameField[a] === oGameData.gameField[b] && oGameData.gameField[a] === oGameData.gameField[c]) {
            clearTimeout(oGameData.timerId);
            return oGameData.gameField[a] === "X" ? 1 : 2;
        }
    }
    if (!oGameData.gameField.includes("")) {
        oGameData.jumbotron.innerHTML = `Oavgjort!`;
        clearTimeout(oGameData.timerId);
        return 3;
    }
    return 0;
}
