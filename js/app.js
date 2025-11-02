// app.js - Caesar cipher + animation améliorée
(function(){
  const inputText = document.getElementById('inputText');
  const shiftNumber = document.getElementById('shiftNumber');
  const shiftRange = document.getElementById('shiftRange');
  const encryptBtn = document.getElementById('encryptBtn');
  const decryptBtn = document.getElementById('decryptBtn');
  const resultBox = document.getElementById('result');
  const animatedPreview = document.getElementById('animatedPreview');
  const animateToggle = document.getElementById('animateToggle');
  const speedSelect = document.getElementById('speed');
  const clearBtn = document.getElementById('clearBtn');
  const preserveCase = document.getElementById('preserveCase');

  let isAnimating = false;

  // sync number <-> range avec animation fluide
  function syncShift(e){
    const v = Math.max(0, Math.min(25, Number(e.target.value)));
    shiftNumber.value = v;
    shiftRange.value = v;
    
    // Mise à jour en temps réel si du texte est présent
    if(inputText.value && !isAnimating){
      const isDecrypt = e.target === decryptBtn;
      runCipher(false); // Toujours chiffrer en temps réel
    }
  }
  
  shiftNumber.addEventListener('input', syncShift);
  shiftRange.addEventListener('input', syncShift);

  // Caesar single char
  function shiftChar(ch, shift, preserve = true){
    const isUpper = ch >= 'A' && ch <= 'Z';
    const isLower = ch >= 'a' && ch <= 'z';
    if(!isUpper && !isLower) return ch;
    const base = isUpper ? 65 : 97;
    const newChar = String.fromCharCode((ch.charCodeAt(0) - base + shift + 26) % 26 + base);
    if(!preserve){
      return newChar.toLowerCase();
    }
    return newChar;
  }

  // fast transform (no animation)
  function caesarFast(text, shift, decrypt=false){
    const s = decrypt ? ((26 - (shift % 26)) % 26) : (shift % 26);
    let out = '';
    for(let ch of text) out += shiftChar(ch, s, preserveCase.checked);
    return out;
  }

  // animated transform letter-by-letter améliorée
  async function caesarAnimated(text, shift, decrypt=false, delay=30){
    animatedPreview.innerHTML = '';
    resultBox.textContent = '';
    const s = decrypt ? ((26 - (shift % 26)) % 26) : (shift % 26);
    
    isAnimating = true;
    encryptBtn.disabled = decryptBtn.disabled = true;
    encryptBtn.classList.add('loading');
    decryptBtn.classList.add('loading');

    // Créer les nodes de lettres
    const letters = Array.from(text).map(ch=>{
      const node = document.createElement('span');
      node.className = 'letter';
      node.textContent = ch;
      
      // Style spécial pour les caractères non-alphabétiques
      if(!/[A-Za-z]/.test(ch)){
        node.style.opacity = '0.6';
        node.style.background = 'transparent';
        node.style.border = '1px dashed #ccc';
      }
      
      animatedPreview.appendChild(node);
      return {ch, node};
    });

    const finalLetters = [];
    
    // Animer chaque lettre
    for(let i=0; i<letters.length; i++){
      const {ch, node} = letters[i];
      
      if(/[A-Za-z]/.test(ch)){
        const isUpper = ch === ch.toUpperCase();
        const base = isUpper ? 65 : 97;
        const start = ch.charCodeAt(0) - base;
        const end = (start + s + 26) % 26;
        
        // Calculer le chemin le plus court
        const diff = (end - start + 26) % 26;
        const direction = diff <= 13 ? 1 : -1;
        const steps = Math.min(diff, 26 - diff);
        
        // Animer étape par étape
        for(let step=0; step<=steps; step++){
          await new Promise(res=>{
            setTimeout(()=>{
              const currentStep = (start + (step * direction) + 26) % 26;
              const currentChar = String.fromCharCode(base + currentStep);
              node.textContent = preserveCase.checked ? currentChar : currentChar.toLowerCase();
              
              // Animation seulement pour les étapes intermédiaires
              if(step < steps){
                node.classList.add('anim');
                setTimeout(() => node.classList.remove('anim'), 200);
              }
              
              res();
            }, delay);
          });
        }
        
        // Caractère final
        const finalChar = shiftChar(ch, s, preserveCase.checked);
        finalLetters.push(finalChar);
        node.textContent = finalChar;
        node.classList.add('anim');
        
      } else {
        // Animation simple pour les non-lettres
        node.style.opacity = '1';
        node.style.transform = 'scale(1.1)';
        setTimeout(() => {
          node.style.transform = 'scale(1)';
        }, 300);
        finalLetters.push(ch);
      }
    }

    // Afficher le résultat final
    const finalText = finalLetters.join('');
    resultBox.textContent = finalText;
    resultBox.style.animation = 'slideUp 0.5s ease-out';
    
    // Réactiver les boutons
    isAnimating = false;
    encryptBtn.disabled = decryptBtn.disabled = false;
    encryptBtn.classList.remove('loading');
    decryptBtn.classList.remove('loading');
    
    return finalText;
  }

  // Exécuter le chiffrement
  async function runCipher(isDecrypt=false){
    const txt = inputText.value.trim();
    const shift = Number(shiftNumber.value) || 0;
    const animate = animateToggle.checked;
    const speed = Number(speedSelect.value) || 30;
    
    if(!txt){
      resultBox.textContent = '(Enter text to encrypt/decrypt)';
      animatedPreview.innerHTML = '';
      resultBox.style.background = 'var(--bg-secondary)';
      return;
    }

    try {
      if(!animate){
        const out = caesarFast(txt, shift, isDecrypt);
        resultBox.textContent = out;
        animatedPreview.innerHTML = '';
        resultBox.style.animation = 'slideUp 0.3s ease-out';
      } else {
        await caesarAnimated(txt, shift, isDecrypt, speed);
      }
      
      // Style de succès
      resultBox.style.background = 'linear-gradient(135deg, #f0f4ff, #e6f3ff)';
      resultBox.style.borderColor = 'var(--primary)';
      
    } catch(error) {
      resultBox.textContent = 'Error: ' + error.message;
      resultBox.style.background = '#fee2e2';
      resultBox.style.borderColor = '#ef4444';
    }
  }

  // Événements
  encryptBtn.addEventListener('click', ()=> runCipher(false));
  decryptBtn.addEventListener('click', ()=> runCipher(true));
  
  clearBtn.addEventListener('click', ()=>{
    inputText.value = '';
    resultBox.textContent = '';
    animatedPreview.innerHTML = '';
    resultBox.style.background = 'var(--bg-secondary)';
    resultBox.style.borderColor = 'var(--border)';
    inputText.focus();
  });

  // Raccourcis clavier
  inputText.addEventListener('keydown', (e)=>{
    if(e.ctrlKey && e.key === 'Enter') runCipher(false);
    if(e.ctrlKey && e.key === 'Shift') runCipher(true);
  });

  // Mise à jour en temps réel pour les petites entrées
  inputText.addEventListener('input', (e)=>{
    const txt = e.target.value;
    if(txt.length > 0 && txt.length <= 50 && !isAnimating){
      clearTimeout(window.realtimeTimeout);
      window.realtimeTimeout = setTimeout(() => runCipher(false), 500);
    }
  });

  // Initialisation
  shiftNumber.dispatchEvent(new Event('input'));
  inputText.focus();
  
  // Effet de focus automatique
  setTimeout(() => {
    inputText.style.transform = 'scale(1.02)';
    setTimeout(() => inputText.style.transform = 'scale(1)', 300);
  }, 1000);
})();