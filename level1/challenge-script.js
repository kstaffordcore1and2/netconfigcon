document.addEventListener('DOMContentLoaded', () => {
    // --- Data for Challenges ---
    
    // Challenge 1: Ordering Steps
    const correctOrderSteps = [
        "Broadcast for an Address",
        "DHCP Assigns internal IP and DNS address",
        "User Types Domain Name",
        "Local System Files (browser cache & hosts file) Checked",
        "OS DNS Cache Checked",
        "Query Sent to ISP's DNS",
        "CNAME Alias Found",
        "A/AAAA Record Found",
        "IP address found and connection Established"
    ];

    // Challenge 2: Multiple Choice Questions
    const quizQuestions = [
        {
            question: "What is the primary purpose of a CNAME record?",
            options: [
                "To map a domain name to an IPv4 address.",
                "To assign a computer a dynamic IP address.",
                "To create an alias that points one domain name to another domain name.",
                "To hold the final IPv6 address."
            ],
            correctAnswer: "To create an alias that points one domain name to another domain name."
        },
        {
            question: "In the name resolution process, which component is checked *first*?",
            options: [
                "The external DNS Server.",
                "The Hosts File.",
                "The DHCP Server.",
                "The OS DNS Cache."
            ],
            correctAnswer: "The Hosts File."
        },
        {
            question: "Which type of record is used to map a domain name to an IPv6 address?",
            options: [
                "A Record",
                "CNAME Record",
                "MX Record",
                "AAAA Record"
            ],
            correctAnswer: "AAAA Record"
        },
        {
            question: "What material is Mario's overalls made of?",
            options: [
                "Pulverized mushrooms",
                "Denim denim denim",
                "Cotton polyester blend",
                "Yoshi leather"
            ],
            correctAnswer: "Denim denim denim"
        }
    ];

    // --- Challenge 1: Ordering Logic ---
    const dropZonesContainer = document.getElementById('drop-zones');
    const dragItemsContainer = document.getElementById('drag-items');
    const checkOrderButton = document.getElementById('check-order-button');
    const orderFeedback = document.getElementById('order-feedback');
    // Track the element currently being dragged (reference is simpler than relying only on dataTransfer)
    let currentDragged = null;
    
    // Shuffle function (Fisher-Yates)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function createOrderingChallenge() {
        // Create drop zones
        dropZonesContainer.innerHTML = '';
        correctOrderSteps.forEach((step, index) => {
            const zone = document.createElement('div');
            zone.classList.add('drop-zone');
            zone.id = `zone-${index}`;
            // Keep a placeholder text accessible and store a visible index for CSS ::before
            zone.dataset.index = `${index + 1}.`;
            zone.textContent = `Drop Step Here`;
            zone.dataset.correct = step; // Store the correct step here
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                zone.classList.add('hover');
            });
            zone.addEventListener('dragleave', () => zone.classList.remove('hover'));
            // Use the zone itself as the drop target (handleDrop will use e.currentTarget)
            zone.addEventListener('drop', handleDrop);
            dropZonesContainer.appendChild(zone);
        });

        // Create draggable items
        dragItemsContainer.innerHTML = '';
        const draggableSteps = [...correctOrderSteps];
        shuffleArray(draggableSteps);
        
        draggableSteps.forEach((step) => {
            const item = document.createElement('div');
            item.classList.add('draggable-step');
            item.setAttribute('draggable', true);
            item.textContent = step;
            item.dataset.value = step;
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
            dragItemsContainer.appendChild(item);
        });

        // Allow dropping back into the pool of draggable items
        dragItemsContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            dragItemsContainer.classList.add('hover');
        });
        dragItemsContainer.addEventListener('dragleave', () => dragItemsContainer.classList.remove('hover'));
        dragItemsContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            dragItemsContainer.classList.remove('hover');
            if (!currentDragged) return;

            // If dragged from a zone, restore that zone's placeholder
            const prevZone = currentDragged.closest('.drop-zone');
            if (prevZone) restoreZonePlaceholder(prevZone);

            // Append the dragged item back to the pool and ensure it's draggable
            dragItemsContainer.appendChild(currentDragged);
            currentDragged.setAttribute('draggable', 'true');
            currentDragged.classList.remove('placed');
            currentDragged = null;
        });

        orderFeedback.style.display = 'none';
    }

    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.value);
        e.target.classList.add('dragging');
        currentDragged = e.target;
    }

    function handleDragEnd(e) {
        // Clear dragging class and currentDragged reference if drop didn't complete
        if (e.target) e.target.classList.remove('dragging');
        // We don't clear currentDragged here because drop handlers will manage it. However, to be safe,
        // clear it after a short timeout if it wasn't handled (this avoids stale state on some browsers).
        setTimeout(() => {
            if (currentDragged && !document.body.contains(currentDragged)) currentDragged = null;
        }, 50);
    }

    function handleDrop(e) {
        // Ensure we operate on the drop zone element regardless of which sub-node received the event
        e.preventDefault();
        const zone = e.currentTarget && e.currentTarget.classList.contains('drop-zone') ? e.currentTarget : e.target.closest('.drop-zone');
        if (!zone) return;
        zone.classList.remove('hover');

        const data = e.dataTransfer.getData('text/plain');
        // Prefer using currentDragged reference if available
        const draggedElement = currentDragged || Array.from(document.querySelectorAll('.draggable-step')).find(el => el.dataset.value === data);
        if (!draggedElement) return;

        // If dropping onto the same zone it came from, do nothing
        const srcZone = draggedElement.closest('.drop-zone');
        if (srcZone && srcZone === zone) return;

        // If the zone is empty, simply move the dragged element there
        if (zone.children.length === 0) {
            if (draggedElement.parentNode) draggedElement.parentNode.removeChild(draggedElement);
            zone.textContent = '';
            zone.appendChild(draggedElement);
            draggedElement.setAttribute('draggable', 'true');
            draggedElement.classList.remove('dragging');
            draggedElement.classList.add('placed');
            currentDragged = null;
            return;
        }

        // If the zone already has an element, perform a swap
        const existing = zone.querySelector('.draggable-step');
        if (!existing) return; // defensive

        // If dragged element came from the pool (dragItemsContainer)
        if (draggedElement.parentNode === dragItemsContainer) {
            // Move existing back to pool
            restoreZonePlaceholder(zone);
            dragItemsContainer.appendChild(existing);
            existing.setAttribute('draggable', 'true');
            existing.classList.remove('placed');

            // Place dragged into the zone
            zone.textContent = '';
            zone.appendChild(draggedElement);
            draggedElement.classList.add('placed');
            currentDragged = null;
            return;
        }

        // If dragged element came from another zone, swap them
        if (srcZone && srcZone.classList.contains('drop-zone')) {
            // Remove dragged from its source zone
            srcZone.removeChild(draggedElement);
            // Place existing into source zone
            srcZone.textContent = '';
            srcZone.appendChild(existing);
            // Place dragged into target zone
            zone.textContent = '';
            zone.removeChild(existing);
            zone.appendChild(draggedElement);

            // Keep both draggable
            existing.setAttribute('draggable', 'true');
            existing.classList.add('placed');
            draggedElement.classList.add('placed');
            currentDragged = null;
            return;
        }
    }

    function checkOrder() {
        const totalSteps = correctOrderSteps.length;

        // First ensure all zones are filled
        for (let i = 0; i < totalSteps; i++) {
            const zone = document.getElementById(`zone-${i}`);
            if (!zone || !zone.querySelector('.draggable-step')) {
                orderFeedback.style.display = 'block';
                orderFeedback.classList.remove('correct');
                orderFeedback.classList.add('incorrect');
                orderFeedback.textContent = 'Please place all steps into the left-side board before submitting.';
                return;
            }
        }

        // Check correctness but DO NOT reveal which specific ones are wrong
        let allCorrect = true;
        for (let i = 0; i < totalSteps; i++) {
            const zone = document.getElementById(`zone-${i}`);
            const item = zone.querySelector('.draggable-step');
            if (!item || item.dataset.value !== zone.dataset.correct) {
                allCorrect = false;
                break;
            }
        }

        orderFeedback.style.display = 'block';
        if (allCorrect) {
            orderFeedback.classList.remove('incorrect');
            orderFeedback.classList.add('correct');
            orderFeedback.textContent = "🥳 Perfect! You correctly ordered all the steps in the Name Resolution flow!";
            // mark ordering as completed
            localStorage.setItem('netconfigcon_level1_ordering_done', 'true');
            // play correct sound
            const audioCorrect = document.getElementById('audio-correct');
            if (audioCorrect) { try { audioCorrect.cloneNode().play(); } catch(e){} }
            revealLevel2IfReady();
        } else {
            orderFeedback.classList.remove('correct');
            orderFeedback.classList.add('incorrect');
            orderFeedback.textContent = 'Not quite right. You must reset the board and try again.';
            const audioWrong = document.getElementById('audio-wrong');
            if (audioWrong) { try { audioWrong.cloneNode().play(); } catch(e){} }
        }
    }

    checkOrderButton.addEventListener('click', checkOrder);

    // Hook up reset button (exists in markup now)
    const resetOrderButton = document.getElementById('reset-order-button');
    if (resetOrderButton) {
        resetOrderButton.addEventListener('click', () => {
            createOrderingChallenge();
            orderFeedback.style.display = 'none';
        });
    }
    const resetQuizButton = document.getElementById('reset-quiz-button');
    if (resetQuizButton) {
        resetQuizButton.addEventListener('click', () => {
            createQuiz();
            orderFeedback.style.display = 'none';
        });
    }
    function restoreZonePlaceholder(zone) {
        if (!zone) return;
        // Restore the zone placeholder text and clear children
        zone.innerHTML = '';
        zone.textContent = 'Drop Step Here';
        // reapply index so CSS ::before can show the number
        if (zone.dataset.index) {
            zone.dataset.index = zone.dataset.index; // keep as-is
        }
    }

    // --- Challenge 2: Multiple Choice Logic ---
    const quizContainer = document.getElementById('mc-quiz-container');
    const submitQuizButton = document.getElementById('submit-quiz-button');
    const quizScoreDisplay = document.getElementById('quiz-score');

    function createQuiz() {
        quizContainer.innerHTML = '';
        quizQuestions.forEach((q, qIndex) => {
            const block = document.createElement('div');
            block.classList.add('question-block');
            
            const text = document.createElement('p');
            text.classList.add('question-text');
            text.textContent = `Q${qIndex + 1}: ${q.question}`;
            block.appendChild(text);

            shuffleArray(q.options); // Shuffle options
            
            q.options.forEach((option, oIndex) => {
                const label = document.createElement('label');
                label.classList.add('option-label');
                
                const input = document.createElement('input');
                input.type = 'radio';
                input.name = `question-${qIndex}`;
                input.value = option;
                input.id = `q${qIndex}-o${oIndex}`;
                
                label.appendChild(input);
                label.appendChild(document.createTextNode(option));
                block.appendChild(label);
            });
            quizContainer.appendChild(block);
        });

        quizScoreDisplay.style.display = 'none';
    }

    function submitQuiz() {
        let score = 0;
        quizQuestions.forEach((q, qIndex) => {
            const selectedOption = document.querySelector(`input[name="question-${qIndex}"]:checked`);
            if (selectedOption && selectedOption.value === q.correctAnswer) {
                score++;
            }
        });

        quizScoreDisplay.style.display = 'block';
        if (score === quizQuestions.length) {
            quizScoreDisplay.classList.remove('incorrect');
            quizScoreDisplay.classList.add('correct');
            quizScoreDisplay.textContent = `🥳 Amazing! You got ${score} out of ${quizQuestions.length} correct. Full marks!`;
            // mark quiz as completed
            localStorage.setItem('netconfigcon_level1_quiz_done', 'true');
                const audioCorrect = document.getElementById('audio-correct');
                if (audioCorrect) { try { audioCorrect.cloneNode().play(); } catch(e){} }
                revealLevel2IfReady();
        } else {
            quizScoreDisplay.classList.remove('correct');
            quizScoreDisplay.classList.add('incorrect');
            quizScoreDisplay.textContent = `Good effort! You got ${score} out of ${quizQuestions.length} correct. Review your answers and try again.`;
                const audioWrong = document.getElementById('audio-wrong');
                if (audioWrong) { try { audioWrong.cloneNode().play(); } catch(e){} }
        }
    }

    // Reveal Level 2 link only when both ordering and quiz are completed
    function revealLevel2IfReady() {
        const orderingDone = localStorage.getItem('netconfigcon_level1_ordering_done') === 'true';
        const quizDone = localStorage.getItem('netconfigcon_level1_quiz_done') === 'true';
        if (orderingDone && quizDone) {
            const level2Link = document.getElementById('level2-link');
            if (level2Link) {
                level2Link.style.display = '';
                // Also set a flag so other pages can reference completion
                localStorage.setItem('netconfigcon_level1_completed', 'true');
            }
        }
    }

    submitQuizButton.addEventListener('click', submitQuiz);

    // --- Initialize Challenges ---
    createOrderingChallenge();
    createQuiz();
});