document.addEventListener('DOMContentLoaded', () => {
    const startButton = document.getElementById('start-button');
    const nextButton = document.getElementById('next-button');
    const prevButton = document.getElementById('prev-button');
    const resetButton = document.getElementById('reset-button');
    const stepTitle = document.getElementById('step-title');
    const stepContent = document.getElementById('step-content');
    const flowDisplay = document.getElementById('flow-display');

    // Inject simple styles for bolded content so it stands out with a contrasting color.
    (function injectBoldStyles() {
        const s = document.createElement('style');
        s.type = 'text/css';
        s.textContent = `
            /* Static contrasting style for emphasized text */
            b, strong, .bold, [bold], [style*="font-weight: bold"], [style*="font-weight:700"], [style*="font-weight: 700"] {
                color: #d35400; /* warm orange contrasting the cyan scheme */
                background-color: transparent;
                padding: 0 2px;
                border-radius: 2px;
                font-weight: 700;
            }
        `;
        document.head.appendChild(s);
    })();

    // ...existing code...

    let currentStep = 0;

    const flowSteps = [
        {
            title: "1. The Computer Powers On",
            content: "Your computer needs a network address. It broadcasts a request to the network to obtain a unique <b>IP Address.</b>"
        },
        {
            title: "2. DHCP: The Address Giver",
            content: "The <b>DHCP server</b> provides your computer with its <b>IP Address</b>, subnet mask, default gateway and the address of the necessary <b>DNS Server.</b>"
        },
        {
            title: "3. The Name Request",
            content: "You open your browser and type in a domain name, like 'www.nintendo.com'. The computer needs the <b>matching IP address</b> to find the server."
        },
        {
            title: "4. Local System Checks",
            content: "The OS performs quick local checks before touching the network: <br><ul><li><b>Hosts File:</b> Checks this static local file that can override any global DNS setting.</li><li><b>Browser Cache:</b> Checks the temporary store of recent lookups inside the browser.<br>If a match is found in either, the network request is skipped."
        },
        {
            title: "5.  OS DNS Cache Check",
            content: "If no match was found locally, the OS checks its <b>Operating System (OS) DNS Cache</b>. This is the OS's record of other recent lookups. If the IP isn't here, the request is sent to the network."
        },
        {
            title: "6. DNS Server Query",
            content: "The request leaves your computer and travels to your ISP's <b>DNS Server</b>. The server's job is now to find the correct <b>IP address</b> for the requested <b>domain name.</b>"
        },
        {
            title: "7. CNAME Check (The Alias)",
            content: "The DNS server may first find a <b>Canonical Name (CNAME)</b> record. This is an alias that points the initial name <b>(e.g., www.nintendo.com)</b> to its 'true name' <b>(e.g., nintendo-cdn.com)</b>. If a <b>CNAME</b> exists, the server must look up the true name next."
        },
        {
            title: "8. A and AAAA (The Final Address)",
            content: "The DNS server finds the <b>A</b> or <b>AAAA record</b>. The <b>A</b> record holds the final <b>IPv4 address</b>, and the <b>AAAA</b> record holds the final <b>IPv6 address</b>. The final IP address is then returned to your computer"
        },
        {
            title: "9. Connection Established",
            content: "Your computer uses the final <b>IP Address</b> to establish a direct connection (TCP/IP) with the web server, and the requested webpage begins to load."
        }
    ];

    function updateDisplay() {
        if (currentStep >= flowSteps.length) {
            endFlow();
            return;
        }
        
        const step = flowSteps[currentStep];
        stepTitle.textContent = `${step.title}`;
    stepContent.innerHTML = `<p>${step.content}</p>`;
        
        // Show/Hide buttons
        startButton.style.display = 'none';
        nextButton.style.display = (currentStep < flowSteps.length - 1) ? 'block' : 'none';
        prevButton.style.display = (currentStep > 0) ? 'block' : 'none';
        resetButton.style.display = 'block';

        // Reveal Level 1 Challenge link when the last step (Connection Established) is displayed
        const level1Link = document.getElementById('level1-link');
        if (level1Link) {
            if (currentStep === flowSteps.length - 1) {
                level1Link.style.display = '';
                localStorage.setItem('netconfigcon_flow_completed', 'true');
            } else {
                level1Link.style.display = 'none';
            }
        }

        // Animate the step change
        flowDisplay.style.transform = 'scale(0.98)';
        setTimeout(() => {
            flowDisplay.style.transform = 'scale(1)';
        }, 100);
    }

    function resetFlow() {
        currentStep = 0;
        stepTitle.textContent = "Press START to begin the flow.";
        stepContent.innerHTML = `<p>We will trace the path from powering on your computer to loading a website.</p>`;
        startButton.style.display = 'block';
        nextButton.style.display = 'none';
        prevButton.style.display = 'none';
        resetButton.style.display = 'none';
        // hide Level 1 link and clear flow completion flag when resetting
        const level1Link = document.getElementById('level1-link');
        if (level1Link) level1Link.style.display = 'none';
        localStorage.removeItem('netconfigcon_flow_completed');
    }

    function endFlow() {
        stepTitle.textContent = "Flow Complete!";
        stepContent.innerHTML = "<p>You have successfully traced the entire path of name resolution! **The key takeaway is that the Hosts File is checked first (the override), and DNS (A, AAAA, CNAME) is global.**</p>";
        nextButton.style.display = 'none';
        // Show Level 1 Challenge link when the connection is established / flow completes
        const level1Link = document.getElementById('level1-link');
        if (level1Link) {
            level1Link.style.display = '';
            // Optional: mark in localStorage that the flow was completed
            localStorage.setItem('netconfigcon_flow_completed', 'true');
        }
    }

    // Event Listeners
    startButton.addEventListener('click', () => {
        currentStep = 0;
        updateDisplay();
        nextButton.style.display = 'block';
    });

    nextButton.addEventListener('click', () => {
        currentStep++;
        updateDisplay();
    });

    prevButton.addEventListener('click', () => {
        if (currentStep > 0) {
            currentStep--;
            updateDisplay();
        }
    });

    resetButton.addEventListener('click', resetFlow);

    // Initialize on load
    resetFlow();
});