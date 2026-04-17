document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const statusPanel = document.getElementById('upload-status');
    const resultsSection = document.getElementById('results-section');
    const timelineContainer = document.getElementById('timeline-container');
    const browseText = document.querySelector('.browse-text');

    // Click to browse
    browseText.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });
    
    dropZone.addEventListener('click', () => {
        fileInput.click();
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
        // UI Update
        dropZone.classList.add('hidden');
        statusPanel.classList.remove('hidden');
        resultsSection.classList.add('hidden');
        timelineContainer.innerHTML = ''; // clear old results

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/transcribe', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || 'Failed to transcribe audio. Ensure API key is valid and backend reachable.');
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
        statusPanel.classList.add('hidden');
        resultsSection.classList.remove('hidden');
        dropZone.classList.remove('hidden'); // allow uploading again

        const entries = data.diarized_transcript?.entries;

        if (!entries || entries.length === 0) {
            timelineContainer.innerHTML = '<p style="color: var(--text-secondary)">No transcript entries found.</p>';
            return;
        }

        entries.forEach((entry, idx) => {
            const speakerNum = parseInt(entry.speaker_id, 10);
            const speakerClass = `speaker-color-${speakerNum % 3}`; // Cycle through colors if more than 3 speakers
            const speakerName = `Speaker ${speakerNum + 1}`;
            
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
