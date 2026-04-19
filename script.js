document.addEventListener('DOMContentLoaded', () => {
    let entries = JSON.parse(localStorage.getItem('soloLevelingDrivingLogs')) || [];
    let isEditing = false;

    // DOM Elements
    const loadingScreen = document.getElementById('loading-screen');
    const appContainer = document.getElementById('app-container');
    const entryForm = document.getElementById('entry-form');
    const dateInput = document.getElementById('date-input');
    const kmInput = document.getElementById('km-input');
    const entryIdInput = document.getElementById('entry-id');
    const entriesList = document.getElementById('entries-list');
    const totalKmDisplay = document.getElementById('total-km');
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');
    
    // Modal Elements
    const modalOverlay = document.getElementById('entry-modal');
    const fabAdd = document.getElementById('fab-add');
    const cancelBtn = document.getElementById('cancel-btn');

    // Initialization
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            appContainer.classList.remove('hidden');
            renderUI();
        }, 300);
    }, 1200);

    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // Core Functions
    function saveToStorage() {
        localStorage.setItem('soloLevelingDrivingLogs', JSON.stringify(entries));
    }

    function calculateTotal() {
        const total = entries.reduce((sum, entry) => sum + parseFloat(entry.km), 0);
        totalKmDisplay.textContent = total.toFixed(1);
    }

    function renderUI() {
        entriesList.innerHTML = '';
        
        // ULTIMATE DESCENDING SORT: Sorts by newest date, ties broken by exact time created
        const sortedEntries = [...entries].sort((a, b) => {
            if (a.date === b.date) {
                return b.id - a.id; // Newest exact entry shows first if on the same day
            }
            return new Date(b.date) - new Date(a.date); // Newest date shows first
        });

        if (sortedEntries.length === 0) {
            entriesList.innerHTML = '<p style="color: #555; text-align: center; font-size: 0.9rem;">NO QUEST LOGS FOUND.</p>';
        }

        sortedEntries.forEach(entry => {
            const card = document.createElement('div');
            card.className = 'entry-card';
            
            // Logic for 0 KM Leave Tag
            const kmValue = parseFloat(entry.km);
            const kmDisplayHTML = kmValue === 0 
                ? `<span class="leave-tag">[ LEAVE ]</span>` 
                : `<span class="km">${kmValue.toFixed(1)} KM</span>`;

            card.innerHTML = `
                <div class="entry-info">
                    <span class="date">[ ${formatDate(entry.date)} ]</span>
                    ${kmDisplayHTML}
                </div>
                <div class="entry-actions">
                    <button class="action-btn edit-btn" onclick="editEntry(${entry.id})">EDIT</button>
                    <button class="action-btn delete-btn" onclick="deleteEntry(${entry.id})">DEL</button>
                </div>
            `;
            entriesList.appendChild(card);
        });
        calculateTotal();
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options).toUpperCase();
    }

    // Modal Control Functions
    function openModal() {
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; 
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = ''; 
        setTimeout(resetFormState, 300); 
    }

    // Event Handlers
    fabAdd.addEventListener('click', openModal);
    cancelBtn.addEventListener('click', closeModal);

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    entryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dateVal = dateInput.value;
        const kmVal = kmInput.value;

        if (isEditing) {
            const idToUpdate = parseInt(entryIdInput.value);
            const index = entries.findIndex(entry => entry.id === idToUpdate);
            if (index !== -1) {
                entries[index].date = dateVal;
                entries[index].km = kmVal;
            }
        } else {
            entries.push({ id: Date.now(), date: dateVal, km: kmVal });
        }

        saveToStorage();
        renderUI();
        closeModal();
    });

    // Global CRUD Actions
    window.deleteEntry = function(id) {
        if (confirm("SYSTEM WARNING: DELETE THIS LOG?")) {
            entries = entries.filter(entry => entry.id !== id);
            saveToStorage();
            renderUI();
        }
    };

    window.editEntry = function(id) {
        const entry = entries.find(e => e.id === id);
        if (entry) {
            dateInput.value = entry.date;
            kmInput.value = entry.km;
            entryIdInput.value = entry.id;
            
            isEditing = true;
            formTitle.textContent = "UPDATE QUEST LOG";
            formTitle.style.color = "#ffb000"; 
            submitBtn.textContent = "SAVE OVERRIDE";
            submitBtn.style.borderColor = "#ffb000";
            submitBtn.style.color = "#ffb000";
            
            openModal();
        }
    };

    function resetFormState() {
        isEditing = false;
        entryIdInput.value = '';
        kmInput.value = '';
        dateInput.value = today;
        
        formTitle.textContent = "NEW LOG ENTRY";
        formTitle.style.color = "#00e5ff";
        
        submitBtn.textContent = "CONFIRM ENTRY";
        submitBtn.style.borderColor = "#00e5ff";
        submitBtn.style.color = "#00e5ff";
    }
});