document.addEventListener('DOMContentLoaded', () => {
    // --- Referencias a Elementos del DOM ---
    const gameBoard = document.getElementById('game-board');
    const timerElement = document.getElementById('timer');
    const difficultySelector = document.getElementById('difficulty-selector');
    const gameContainer = document.getElementById('game-container');
    const resultModal = document.getElementById('result-modal');
    const resultMessage = document.getElementById('result-message');
    const resultGif = document.getElementById('result-gif');
    const restartBtn = document.getElementById('restart-btn');
    const difficultyBtns = document.querySelectorAll('.difficulty-btn');

    // --- Definición de Imágenes y Niveles ---
    const allCards = [
        { name: 'gojo', img: 'img/1.gif' },
        { name: 'itadori', img: 'img/2.webp' },
        { name: 'sukuna', img: 'img/3.webp' },
        { name: 'fushiguro', img: 'img/4.jpeg' },
        { name: 'nobara', img: 'img/5.jpeg' },
        { name: 'maki', img: 'img/6.jpeg' },
        { name: 'toge', img: 'img/7.jpeg' },
        { name: 'panda', img: 'img/8.jpeg' },
        { name: 'nanami', img: 'img/9.jpeg' },
        { name: 'todo', img: 'img/10.jpeg' },
        { name: 'geto', img: 'img/11.jpeg' },
        { name: 'mahito', img: 'img/12.jpeg' },
    ];
    
    const levelConfig = {
        easy: { pairs: 4, time: 90, grid: '4x2' },
        medium: { pairs: 8, time: 60, grid: '4x4' },
        hard: { pairs: 12, time: 40, grid: '6x4' }
    };

    // --- Estado del Juego ---
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let matchesFound = 0;
    let totalPairs = 0;
    let timer;
    let timerId;

    // --- Lógica del Juego ---

    /**
     * Algoritmo de Mezcla de Fisher-Yates
     * @param {Array} array - El array a mezclar.
     * @returns {Array} - El array mezclado.
     */
    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    /**
     * Crea y renderiza el tablero de juego dinámicamente según el nivel.
     * @param {string} level - Nivel de dificultad ('easy', 'medium', 'hard').
     */
    function generateBoard(level) {
        const config = levelConfig[level];
        totalPairs = config.pairs;
        
        // Ajustar el grid del tablero
        const [cols, rows] = config.grid.split('x');
        gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        
        const cardPool = allCards.slice(0, totalPairs);
        const gameCards = shuffle([...cardPool, ...cardPool]);

        gameBoard.innerHTML = ''; // Limpiar tablero anterior
        matchesFound = 0;

        gameCards.forEach(cardInfo => {
            const cardElement = document.createElement('div');
            cardElement.classList.add('card');
            cardElement.dataset.name = cardInfo.name;

            cardElement.innerHTML = `
                <div class="card-face card-front">
                    <img src="${cardInfo.img}" alt="${cardInfo.name}">
                </div>
                <div class="card-face card-back">
                    <img src="img/back.png" alt="Reverso de la carta">
                </div>
            `;
            
            cardElement.addEventListener('click', flipCard);
            gameBoard.appendChild(cardElement);
        });

        startTimer(config.time);
    }

    /**
     * Inicia el temporizador de cuenta regresiva.
     * @param {number} duration - Duración en segundos.
     */
    function startTimer(duration) {
        let timeLeft = duration;
        timerElement.textContent = timeLeft;
        clearInterval(timerId); // Limpiar cualquier temporizador anterior
        
        timerId = setInterval(() => {
            timeLeft--;
            timerElement.textContent = timeLeft;
            if (timeLeft <= 0) {
                clearInterval(timerId);
                showResult(false); // Perdió
            }
        }, 1000);
    }

    /**
     * Maneja el evento de click en una carta para voltearla.
     */
    function flipCard() {
        if (lockBoard) return;
        if (this === firstCard) return; // Evitar doble clic en la misma carta

        this.classList.add('is-flipped');

        if (!firstCard) {
            firstCard = this;
            return;
        }

        secondCard = this;
        lockBoard = true; // Bloquear el tablero para la verificación

        checkForMatch();
    }

    /**
     * Algoritmo de comparación: verifica si las dos cartas volteadas son iguales.
     */
    function checkForMatch() {
        const isMatch = firstCard.dataset.name === secondCard.dataset.name;
        isMatch ? disableCards() : unflipCards();
    }

    /**
     * Desactiva las cartas si coinciden y comprueba si se ha ganado.
     */
    function disableCards() {
        firstCard.removeEventListener('click', flipCard);
        secondCard.removeEventListener('click', flipCard);
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');

        matchesFound++;
        resetBoardState();

        if (matchesFound === totalPairs) {
            clearInterval(timerId);
            setTimeout(() => showResult(true), 500); // Ganó
        }
    }

    /**
     * Vuelve a voltear las cartas si no coinciden después de una pausa.
     */
    function unflipCards() {
        setTimeout(() => {
            firstCard.classList.remove('is-flipped');
            secondCard.classList.remove('is-flipped');
            resetBoardState();
        }, 1200);
    }

    /**
     * Resetea el estado de las cartas seleccionadas y desbloquea el tablero.
     */
    function resetBoardState() {
        [firstCard, secondCard] = [null, null];
        lockBoard = false;
    }


    /**
     * Muestra el modal de resultado (victoria o derrota).
     * @param {boolean} isWin - True si el jugador ganó, false si perdió.
     */
    function showResult(isWin) {
        gameContainer.classList.add('hidden');
        resultModal.classList.add('active');

        if (isWin) {
            resultMessage.textContent = '¡GANASTE, HECHICERO!';
            resultGif.src = 'img/ganaste.gif';
        } else {
            resultMessage.textContent = '¡PERDISTE!';
            resultGif.src = 'img/perdiste.gif';
        }
    }

    /**
     * Reinicia el juego, volviendo a la pantalla de selección de dificultad.
     */
    function restartGame() {
        resultModal.classList.remove('active');
        difficultySelector.classList.add('active');
        gameBoard.innerHTML = '';
    }

    // --- Event Listeners Iniciales ---

    difficultyBtns.forEach(button => {
        button.addEventListener('click', () => {
            const level = button.dataset.level;
            difficultySelector.classList.remove('active');
            gameContainer.classList.remove('hidden');
            generateBoard(level);
        });
    });

    restartBtn.addEventListener('click', restartGame);
});