document.addEventListener('DOMContentLoaded', () => {
    let entries = JSON.parse(localStorage.getItem('soloLevelingDrivingLogs')) || [];
    let isEditing = false;
    let currentlyViewedId = null;

    // DOM Elements - Navigation & Views
    const loadingScreen = document.getElementById('loading-screen');
    const appContainer = document.getElementById('app-container');
    const tabLogsBtn = document.getElementById('tab-btn-logs');
    const tabStatsBtn = document.getElementById('tab-btn-stats');
    const viewLogs = document.getElementById('view-logs');
    const viewStats = document.getElementById('view-stats');
    const questBanner = document.getElementById('daily-quest-banner');

    // DOM Elements - Forms & Modals
    const entryForm = document.getElementById('entry-form');
    const dateInput = document.getElementById('date-input');
    const kmInput = document.getElementById('km-input');
    const entryIdInput = document.getElementById('entry-id');
    const inputModal = document.getElementById('entry-modal');
    const detailsModal = document.getElementById('details-modal');
    const fabAdd = document.getElementById('fab-add');
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');

    // DOM Elements - Data Injection
    const entriesList = document.getElementById('entries-list');
    const totalKmDisplay = document.getElementById('total-km');
    const totalDaysDisplay = document.getElementById('total-days');
    const detailDate = document.getElementById('detail-date');
    const detailStatus = document.getElementById('detail-status');
    const detailKm = document.getElementById('detail-km');

    // Initialization
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            appContainer.classList.remove('hidden');
            renderUI();
        }, 300);
    }, 1000);

    const getTodayString = () => new Date().toISOString().split('T')[0];
    dateInput.value = getTodayString();

    // Tab Logic
    function switchTab(showStats) {
        if (showStats) {
            tabStatsBtn.classList.add('active-tab');
            tabLogsBtn.classList.remove('active-tab');
            viewStats.classList.remove('hidden-view');
            viewLogs.classList.add('hidden-view');
            renderChart();
        } else {
            tabLogsBtn.classList.add('active-tab');
            tabStatsBtn.classList.remove('active-tab');
            viewLogs.classList.remove('hidden-view');
            viewStats.classList.add('hidden-view');
        }
    }
    tabLogsBtn.addEventListener('click', () => switchTab(false));
    tabStatsBtn.addEventListener('click', () => switchTab(true));

    // Core Data Functions
    function saveToStorage() { localStorage.setItem('soloLevelingDrivingLogs', JSON.stringify(entries)); }
    function formatDate(dateString) { return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase(); }

    function checkDailyQuest() {
        const today = getTodayString();
        const hasLoggedToday = entries.some(entry => entry.date === today);
        
        if (hasLoggedToday) {
            questBanner.className = 'system-banner cleared';
            questBanner.textContent = '[ DAILY QUEST: CLEARED ]';
        } else {
            questBanner.className = 'system-banner pending';
            questBanner.textContent = '[ DAILY QUEST: PENDING ]';
        }
    }

    function renderUI() {
        entriesList.innerHTML = '';
        let totalKm = 0;
        
        const sortedEntries = [...entries].sort((a, b) => {
            if (a.date === b.date) return b.id - a.id;
            return new Date(b.date) - new Date(a.date);
        });

        if (sortedEntries.length === 0) {
            entriesList.innerHTML = '<p style="color: #555; text-align: center; font-size: 0.9rem; padding: 20px;">NO QUEST LOGS FOUND.</p>';
        }

        sortedEntries.forEach(entry => {
            const kmValue = parseFloat(entry.km);
            totalKm += kmValue;
            
            const card = document.createElement('div');
            card.className = 'entry-card';
            // Open Details Modal on click
            card.onclick = () => openDetailsModal(entry.id);
            
            const displayHTML = kmValue === 0 
                ? `<span class="leave-tag">[ LEAVE ]</span>` 
                : `<span class="km">${kmValue.toFixed(1)} KM <span style="font-size:0.8rem; color:#00e5ff;">❯</span></span>`;

            card.innerHTML = `
                <div class="entry-info">
                    <span class="date">[ ${formatDate(entry.date)} ]</span>
                </div>
                <div>${displayHTML}</div>
            `;
            entriesList.appendChild(card);
        });

        totalKmDisplay.textContent = totalKm.toFixed(1);
        totalDaysDisplay.textContent = entries.length;
        
        checkDailyQuest();
        if(!viewStats.classList.contains('hidden-view')) renderChart();
    }

    // Chart & Stats Rendering
    function renderChart() {
        const totalDays = entries.length;
        const drivenDays = entries.filter(e => parseFloat(e.km) > 0).length;
        const leaveDays = totalDays - drivenDays;

        document.getElementById('stat-driven').textContent = drivenDays;
        document.getElementById('stat-leave').textContent = leaveDays;

        const percentage = totalDays === 0 ? 0 : Math.round((drivenDays / totalDays) * 100);
        document.getElementById('chart-percentage').textContent = `${percentage}%`;

        // Update CSS Conic Gradient dynamically
        const ring = document.getElementById('stats-ring');
        ring.style.background = `conic-gradient(#00e5ff ${percentage}%, #1f2937 ${percentage}%)`;
    }

    // Modal Controls
    function openInputModal() {
        inputModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function openDetailsModal(id) {
        const entry = entries.find(e => e.id === id);
        if(!entry) return;
        
        currentlyViewedId = id;
        detailDate.textContent = formatDate(entry.date);
        
        if(parseFloat(entry.km) === 0) {
            detailStatus.innerHTML = '<span style="color:#ffb000;">PENALTY (LEAVE)</span>';
            detailKm.textContent = '0 KM';
        } else {
            detailStatus.innerHTML = '<span style="color:#00e5ff;">SYSTEM CLEARED</span>';
            detailKm.textContent = `${parseFloat(entry.km).toFixed(1)} KM`;
        }

        detailsModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeAllModals() {
        inputModal.classList.remove('active');
        detailsModal.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(resetFormState, 300);
    }

    // Event Listeners for Modals
    fabAdd.addEventListener('click', openInputModal);
    
    document.querySelectorAll('.close-modal-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    [inputModal, detailsModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals();
        });
    });

    // Details Modal Actions (Edit / Delete)
    document.getElementById('detail-delete-btn').addEventListener('click', () => {
        if (confirm("SYSTEM WARNING: DELETE RECORD?")) {
            entries = entries.filter(entry => entry.id !== currentlyViewedId);
            saveToStorage();
            renderUI();
            closeAllModals();
        }
    });

    document.getElementById('detail-edit-btn').addEventListener('click', () => {
        const entry = entries.find(e => e.id === currentlyViewedId);
        if (entry) {
            closeAllModals(); // Close details
            setTimeout(() => { // Open input modal in edit mode
                dateInput.value = entry.date;
                kmInput.value = entry.km;
                entryIdInput.value = entry.id;
                
                isEditing = true;
                formTitle.textContent = "UPDATE QUEST LOG";
                formTitle.style.color = "#ffb000"; 
                submitBtn.textContent = "SAVE OVERRIDE";
                submitBtn.style.borderColor = "#ffb000";
                submitBtn.style.color = "#ffb000";
                
                openInputModal();
            }, 300);
        }
    });

    // Form Submission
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
        closeAllModals();
    });

    function resetFormState() {
        isEditing = false;
        currentlyViewedId = null;
        entryIdInput.value = '';
        kmInput.value = '';
        dateInput.value = getTodayString();
        
        formTitle.textContent = "NEW LOG ENTRY";
        formTitle.style.color = "#00e5ff";
        submitBtn.textContent = "CONFIRM ENTRY";
        submitBtn.style.borderColor = "#00e5ff";
        submitBtn.style.color = "#00e5ff";
    }
});