// Birthday surprise interactions for Rowena
document.addEventListener("DOMContentLoaded", () => {
  const blowButton = document.getElementById("blow-button");
  const micButton = document.getElementById("mic-button");
  const cakeArea = document.querySelector(".cake-area");
  const cakeStatus = document.getElementById("cake-status");

  function blowCandles() {
    if (!cakeArea) return;
    cakeArea.classList.add("blown");
    if (cakeStatus) cakeStatus.textContent = "Yay! Your candles are out. May all your wishes come true! ♡";
    if (blowButton) blowButton.disabled = true;
    if (micButton) micButton.textContent = "Candles blown ♡";
  }

  if (blowButton) blowButton.addEventListener("click", blowCandles);

  if (micButton) {
    micButton.addEventListener("click", async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        cakeStatus.textContent = "Microphone isn't available here. Use the pink blow button instead. ♡";
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioContextClass();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        cakeStatus.textContent = "Microphone on! Blow gently toward your phone. 🎤";
        let loudFrames = 0;
        const started = Date.now();
        const checkSound = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const value = (data[i] - 128) / 128;
            sum += value * value;
          }
          const volume = Math.sqrt(sum / data.length);
          loudFrames = volume > 0.12 ? loudFrames + 1 : 0;
          if (loudFrames >= 5) {
            stream.getTracks().forEach(track => track.stop());
            audioContext.close();
            blowCandles();
            return;
          }
          if (Date.now() - started > 15000) {
            stream.getTracks().forEach(track => track.stop());
            audioContext.close();
            cakeStatus.textContent = "No worries! Tap 'Blow the candles' to make your wish come true. ♡";
            return;
          }
          requestAnimationFrame(checkSound);
        };
        checkSound();
      } catch (error) {
        cakeStatus.textContent = "Microphone permission wasn't given. You can use the pink blow button instead. ♡";
      }
    });
  }

  const letterButton = document.getElementById("letter-button");
  const letter = document.getElementById("birthday-letter");
  const letterPrompt = document.getElementById("letter-prompt");
  if (letterButton && letter && letterPrompt) {
    letterButton.addEventListener("click", () => {
      const isOpening = letter.hidden;
      letter.hidden = !isOpening;
      letterButton.setAttribute("aria-expanded", String(isOpening));
      letterPrompt.textContent = isOpening ? "Your letter is open ♡" : "Tap to open your letter";
    });
  }
});
