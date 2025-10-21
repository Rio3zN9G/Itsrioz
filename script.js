document.addEventListener("DOMContentLoaded", function() {

    // ----------------------------------------
    // Variabel Global
    // ----------------------------------------
    let audioInitialized = false;
    let speech = new SpeechSynthesisUtterance();
    let googleMaleVoice = null;
    
    // Ambil elemen audio
    const clickSound = document.getElementById('click-sound');
    const hoverSound = document.getElementById('hover-sound');
    
    // Ambil elemen Gerbang Masuk & Konten
    const entryButton = document.getElementById('initiate-btn');
    const entryGate = document.getElementById('entry-gate');
    const mainContent = document.getElementById('main-content');
    const bootLog = document.getElementById('boot-log');

    // ----------------------------------------
    // 1. (BARU) Mulai Animasi Booting
    // ----------------------------------------
    startBootSequence();

    async function startBootSequence() {
        const lines = [
            { text: "Booting kernel v2.5...", class: "" },
            { text: "Loading audio modules...", class: "" },
            { text: "WARN: User permission required for audio API.", class: "fail" },
            { text: "Loading visual assets... OK", class: "success" },
            { text: "Initializing matrix render... OK", class: "success" },
            { text: "Awaiting user initiation...", class: "" }
        ];

        // Fungsi helper untuk mengetik per baris
        const typeLine = (line) => {
            return new Promise(resolve => {
                const p = document.createElement('p');
                if (line.class) p.className = line.class;
                bootLog.appendChild(p);
                
                let i = 0;
                const interval = setInterval(() => {
                    // Tampilkan teks + kursor berkedip
                    p.innerHTML = line.text.substring(0, i) + '<span class="cursor"></span>';
                    i++;
                    if (i > line.text.length) {
                        clearInterval(interval);
                        p.innerHTML = line.text; // Hapus kursor
                        resolve();
                    }
                }, 40); // Kecepatan mengetik
            });
        };

        // Loop melalui setiap baris
        for (const line of lines) {
            await new Promise(r => setTimeout(r, Math.random() * 200 + 100)); // Jeda acak
            await typeLine(line);
        }
        
        // Setelah selesai, tampilkan tombol "ENTER"
        entryButton.classList.add('visible');
    }

    // ----------------------------------------
    // 2. Klik Tombol Inisiasi
    // ----------------------------------------
    entryButton.addEventListener('click', () => {
        // Penting: Mainkan suara pertama *di dalam* event klik pertama
        playSound(clickSound);
        
        // Sembunyikan gerbang
        entryGate.style.opacity = '0';
        setTimeout(() => {
            entryGate.style.display = 'none';
        }, 500);

        // Tampilkan konten utama
        mainContent.style.display = 'block';

        // Inisiasi semua sistem
        initializeAudio(); // <-- Sekarang memuat suara AI dengan benar
        startMatrix();
        startTypingEffect();
        startScrollAnimations();
        
        audioInitialized = true; // Tandai bahwa audio sudah diizinkan
    });

    // ----------------------------------------
    // 3. (DIPERBAIKI) Inisiasi Audio & Suara AI
    // ----------------------------------------
    function initializeAudio() {
        if (!('speechSynthesis' in window)) {
            console.error("Sistem Peringatan: Web Speech API tidak didukung.");
            return;
        }

        speech.lang = "id-ID";
        speech.volume = 1;
        speech.rate = 1;
        speech.pitch = 1.1;

        // Fungsi untuk memuat suara DAN memutar sapaan
        const tryLoadVoicesAndSpeak = () => {
            let voices = window.speechSynthesis.getVoices();
            if (voices.length === 0) {
                // Suara belum siap, event 'onvoiceschanged' akan memicunya lagi
                return;
            }

            // Suara sudah siap!
            googleMaleVoice = voices.find(
                v => v.name.includes("Google") && v.name.includes("Laki-laki") && v.lang === "id-ID"
            ) || voices.find(v => v.lang === "id-ID"); // Fallback suara ID default
            
            if (googleMaleVoice) {
                speech.voice = googleMaleVoice;
            } else {
                console.warn("Peringatan: Suara Google Laki-laki (id-ID) tidak ditemukan. Menggunakan default.");
            }
            
            // Putar sapaan selamat datang
            speakText("Inisiasi sistem selesai. Selamat datang di mainframe Ario Zulkaesi Nubli.");
            
            // Hapus listener agar tidak berjalan ganda
            window.speechSynthesis.onvoiceschanged = null;
        };

        // Set listener JIKA suara belum dimuat
        window.speechSynthesis.onvoiceschanged = tryLoadVoicesAndSpeak;
        
        // Coba muat langsung
        tryLoadVoicesAndSpeak();

        // Siapkan sound effect lainnya
        setupInteractiveSounds();
    }
    
    // ----------------------------------------
    // 4. Fungsi Helper Audio
    // ----------------------------------------
    function playSound(soundElement) {
        if (!soundElement) {
            console.warn("Elemen audio tidak ditemukan.");
            return;
        }
        soundElement.currentTime = 0;
        soundElement.play().catch(e => console.warn("Pemutaran audio gagal:", e));
    }
    
    function speakText(text) {
        // Hanya bicara jika audio sudah diinisiasi oleh klik
        if (!audioInitialized) return; 
        
        // Hentikan suara sebelumnya jika ada
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
        }
        speech.text = text;
        window.speechSynthesis.speak(speech);
    }

    // ----------------------------------------
    // 5. Suara AI Interaktif & Sound Effects
    // ----------------------------------------
    function setupInteractiveSounds() {
        // A. Suara AI saat Hover (Text-to-Speech)
        const ttsElements = document.querySelectorAll('[data-text-to-speak]');
        ttsElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                const text = el.getAttribute('data-text-to-speak');
                speakText(text);
                playSound(hoverSound);
            });
            
            el.addEventListener('mouseleave', () => {
                window.speechSynthesis.cancel(); // Berhenti bicara saat mouse pergi
            });
        });
        
        // B. Sound Effect Klik
        const clickableElements = document.querySelectorAll('a, button, .skill-tag, .project-card');
        clickableElements.forEach(el => {
            // Hindari event dobel pada tombol inisiasi
            if (el.id === 'initiate-btn') return; 
            
            el.addEventListener('click', () => {
                playSound(clickSound);
            });
        });
    }

    // ----------------------------------------
    // 6. Efek Matrix Rain (Canvas)
    // ----------------------------------------
    function startMatrix() {
        const canvas = document.getElementById('matrix-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
        const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const nums = '0123456789';
        const alphabet = katakana + latin + nums;
        const fontSize = 16;
        const columns = canvas.width / fontSize;
        const rainDrops = [];

        for (let x = 0; x < columns; x++) { rainDrops[x] = 1; }

        const draw = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary-color');
            ctx.font = fontSize + 'px monospace';

            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
                if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    rainDrops[i] = 0;
                }
                rainDrops[i]++;
            }
        };
        setInterval(draw, 33);
    }

    // ----------------------------------------
    // 7. Efek Mengetik (Hacker Style)
    // ----------------------------------------
    function startTypingEffect() {
        const typingElement = document.querySelector('.typing-effect');
        if (!typingElement) return;

        const texts = [ "System Developer", "Cybersecurity Analyst", "Network Architect", "Problem Solver" ];
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function type() {
            const currentText = texts[textIndex];
            let speed = isDeleting ? 40 : 100;
            
            if (isDeleting) {
                typingElement.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typingElement.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
            }

            if (!isDeleting && charIndex === currentText.length) {
                isDeleting = true;
                speed = 2000;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
                speed = 500;
            }
            
            setTimeout(type, speed);
        }
        type();
    }

    // ----------------------------------------
    // 8. Animasi "Scan-in" saat Scroll
    // ----------------------------------------
    function startScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isInteracting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        document.querySelectorAll('.animate-on-scan').forEach(element => {
            observer.observe(element);
        });
    }

});