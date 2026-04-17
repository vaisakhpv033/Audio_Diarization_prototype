document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const statusPanel = document.getElementById('upload-status');
    const timelineContainer = document.getElementById('timeline-container');
    const placeholder = document.getElementById('placeholder');
    const resultsBadge = document.getElementById('results-badge');
    const browseText = document.querySelector('.browse-text');
    const scrollableArea = document.getElementById('scrollable-area');
    const modeSelect = document.getElementById('mode-select');
    const modeTooltip = document.getElementById('mode-tooltip');

    modeSelect.addEventListener('change', () => {
        const selectedOption = modeSelect.options[modeSelect.selectedIndex];
        modeTooltip.setAttribute('data-tooltip', selectedOption.getAttribute('data-desc'));
    });

    // Click to browse handling natively handled by label/input interactions usually, or manually:
    browseText.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });
    
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // Keyboard accessibility for browse text
    browseText.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
        }
    });

    // Drag and drop logic
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', handleDrop, false);
    fileInput.addEventListener('change', handleFileSelect, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    function handleFileSelect(e) {
        const files = e.target.files;
        handleFiles(files);
    }

    function handleFiles(files) {
        if (files.length === 0) return;
        const file = files[0];
        
        if (!file.type.startsWith('audio/')) {
            alert('Please upload a valid audio file.');
            return;
        }

        uploadAndTranscribe(file);
    }

    function formatTime(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = (seconds % 60).toFixed(1);
        
        if (hrs > 0) {
            return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.padStart(4, '0')}`;
        }
        return `${mins}:${secs.padStart(4, '0')}`;
    }

    async function uploadAndTranscribe(file) {
        // UI Update: show upload status over drop zone
        dropZone.classList.add('hidden');
        statusPanel.classList.remove('hidden');
        
        // UI Update: clear old results and show placeholder until done
        timelineContainer.innerHTML = ''; 
        timelineContainer.classList.add('hidden');
        placeholder.classList.remove('hidden');
        resultsBadge.classList.add('hidden');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('mode', document.getElementById('mode-select').value);

        try {
            const response = await fetch('/api/transcribe', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                let errMessage = 'Failed to transcribe audio. Ensure API key is valid and backend reachable.';
                try {
                    const err = await response.json();
                    if(err.detail) errMessage = err.detail;
                } catch(e) {}
                throw new Error(errMessage);
            }

            const data = await response.json();
            renderResults(data);

        } catch (error) {
            alert('Error: ' + error.message);
            // Reset UI
            dropZone.classList.remove('hidden');
            statusPanel.classList.add('hidden');
        }
    }

    function renderResults(data) {
        // Reset Left Panel UI
        statusPanel.classList.add('hidden');
        dropZone.classList.remove('hidden'); 

        // Apply Results to Right Panel UI
        placeholder.classList.add('hidden');
        timelineContainer.classList.remove('hidden');
        resultsBadge.classList.remove('hidden');
        
        // Scroll to top of results
        scrollableArea.scrollTo({ top: 0, behavior: 'smooth' });

        const entries = data.diarized_transcript?.entries || [];

        if (entries.length === 0) {
            timelineContainer.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 3rem;">No transcript entries found in this audio.</div>';
            return;
        }

        entries.forEach((entry, idx) => {
            const speakerNum = parseInt(entry.speaker_id, 10) || 0;
            const speakerClass = `speaker-color-${speakerNum % 3}`; 
            
            // Icon representing speaker profile
            const speakerIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
            const speakerName = `${speakerIcon} Speaker ${speakerNum + 1}`;
            
            const startStr = formatTime(entry.start_time_seconds);
            const endStr = formatTime(entry.end_time_seconds);

            const div = document.createElement('div');
            div.className = `timeline-entry ${speakerClass}`;
            div.style.animation = `fadeInUp 0.5s ease-out ${idx * 0.05}s both`;
            
            div.innerHTML = `
                <div class="timeline-meta">
                    <span class="speaker-badge">${speakerName}</span>
                    <span class="time-badge">${startStr} - ${endStr}</span>
                </div>
                <div class="transcript-text">${entry.transcript}</div>
            `;
            timelineContainer.appendChild(div);
        });
    }
});
