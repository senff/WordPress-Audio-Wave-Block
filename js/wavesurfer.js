document.addEventListener('DOMContentLoaded', () => {
    const players = [];

    document.querySelectorAll('.audiowave-player').forEach(playerEl => {
        const button = playerEl.querySelector('.audiowave-play-btn');
        const waveformEl = playerEl.querySelector('.audiowave-waveform');
        const url = waveformEl.dataset.audio;

        const ws = WaveSurfer.create({
            container:     waveformEl,
            waveColor:     waveformEl.dataset.waveColor     || '#000000',
            progressColor: waveformEl.dataset.progressColor || '#abb8c3',
            barWidth:      1,
            height:        34,
            url:           url,
        });

        button.addEventListener('click', () => {
            players.forEach(p => {
                if (p.ws !== ws && p.ws.isPlaying()) {
                    p.ws.pause();
                    p.button.classList.remove('playing');
                    p.button.setAttribute('aria-label', 'Play');
                }
            });

            ws.playPause();
            button.classList.toggle('playing', ws.isPlaying());
            button.setAttribute('aria-label', ws.isPlaying() ? 'Pause' : 'Play');
        });

        ws.on('play',   () => { button.classList.add('playing');    button.setAttribute('aria-label', 'Pause'); });
        ws.on('pause',  () => { button.classList.remove('playing'); button.setAttribute('aria-label', 'Play');  });
        ws.on('finish', () => { button.classList.remove('playing'); button.setAttribute('aria-label', 'Play');  });

        players.push({ ws, button });
    });
});
