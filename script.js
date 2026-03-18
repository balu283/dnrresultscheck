document.addEventListener('DOMContentLoaded', () => {
    // Replace this with your "Published to the web" CSV URL
    const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTJ__WP2svXpmyAE_qMJtZPIiuze7ClxLWp-b9zFX13E8cy254RPmYuBjJ8B3S5aTovx0krEeuz9E1-/pub?output=csv';

    const searchBtn = document.getElementById('searchBtn');
    const rollNumberInput = document.getElementById('rollNumberInput');
    const resultsSection = document.getElementById('resultsSection');
    const errorMsg = document.getElementById('errorMsg');
    const loading = document.getElementById('loading');

    // Display elements
    const resRollNumber = document.getElementById('resRollNumber');
    const resName = document.getElementById('resName');
    const resProgram = document.getElementById('resProgram');
    const resultsBody = document.getElementById('resultsBody');
    const resSGPA = document.getElementById('resSGPA');
    const resGrandTotal = document.getElementById('resGrandTotal');
    const resFinalStatus = document.getElementById('resFinalStatus');

    let cachedData = null;

    const parseCSV = (csv) => {
        const lines = csv.split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

        return lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const obj = {};
            headers.forEach((header, i) => {
                obj[header] = values[i];
            });
            return obj;
        }).filter(row => row['Roll Number']); // Filter out empty rows
    };

    const fetchSheetData = async () => {
        if (cachedData) return cachedData;

        try {
            const response = await fetch(SHEET_CSV_URL);
            if (!response.ok) throw new Error('Failed to fetch data');
            const csvText = await response.text();
            cachedData = parseCSV(csvText);
            return cachedData;
        } catch (error) {
            console.error('Error fetching sheet data:', error);
            throw error;
        }
    };

    const handleSearch = async () => {
        const query = rollNumberInput.value.trim();

        if (!query) {
            alert('Please enter a roll number');
            return;
        }

        if (SHEET_CSV_URL === 'PASTE_YOUR_GOOGLE_SHEET_CSV_URL_HERE') {
            alert('Please configure your Google Sheet CSV URL in script.js');
            return;
        }

        // Reset UI
        resultsSection.style.display = 'none';
        errorMsg.style.display = 'none';
        loading.style.display = 'block';

        try {
            const data = await fetchSheetData();
            const studentRow = data.find(s => s['Roll Number'] === query);

            loading.style.display = 'none';

            if (studentRow) {
                renderResults(studentRow);
            } else {
                errorMsg.style.display = 'block';
            }
        } catch (error) {
            loading.style.display = 'none';
            alert('Error loading data. Make sure your Google Sheet is published to the web as CSV.');
        }
    };

    const renderResults = (row) => {
        // Set info
        resRollNumber.textContent = row['Roll Number'];
        resName.textContent = row['Name'];

        // Handle messy Program header if necessary
        const programKey = Object.keys(row).find(k => k.toLowerCase().includes('program')) || 'Program';
        resProgram.textContent = row[programKey];

        resSGPA.textContent = row['SGPA'];
        resGrandTotal.textContent = row['Grand Total'];
        resFinalStatus.textContent = row['Result'];

        // Color result status
        if (row['Result'] && row['Result'].toUpperCase() === 'PASS') {
            resFinalStatus.className = 'value status-pass';
        } else {
            resFinalStatus.className = 'value status-fail';
        }

        resultsBody.innerHTML = '';

        // Updated list to match CSV headers exactly
        const subjects = [
            { name: 'ENGLISH-1', prefix: 'English-1' },
            { name: 'TELUGU/SANSKRIT-1', prefix: 'Telugu/Sanskrit-1' },
            { name: 'SKILL AI-1', prefix: 'Skill AI-1' },
            { name: 'CS-1', prefix: 'CS-1' },
            { name: 'CS PRACTICAL-1', prefix: 'CS Practical-1' },
            { name: 'CS-2', prefix: 'CS-2' },
            { name: 'CS PRACTICAL-2', prefix: 'CS Practical-2' }
        ];

        subjects.forEach((sub, index) => {
            const tr = document.createElement('tr');
            tr.style.animationDelay = `${index * 50}ms`;

            const intern = row[`${sub.prefix} Internal`] || 'NA';
            const extern = row[`${sub.prefix} External`] || '0';
            const total = row[`${sub.prefix} Total`] || '0';
            const status = (parseInt(total) >= 35 || intern === 'NA' || total === row[`${sub.prefix} External`]) ? 'P' : 'F';

            tr.innerHTML = `
                <td data-label="SUBJECT">${sub.name}</td>
                <td data-label="INTERNAL">${intern}</td>
                <td data-label="EXTERNAL">${extern}</td>
                <td data-label="TOTAL">${total}</td>
                <td data-label="PASS/FAIL"><strong>${status}</strong></td>
            `;
            resultsBody.appendChild(tr);
        });

        resultsSection.style.display = 'block';
    };

    searchBtn.addEventListener('click', handleSearch);

    rollNumberInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
});
