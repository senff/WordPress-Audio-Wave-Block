(function (blocks, element, blockEditor, components) {
    var el = element.createElement;
    var Fragment = element.Fragment;
    var useEffect = element.useEffect;
    var useRef = element.useRef;
    var useState = element.useState;
    var MediaPlaceholder = blockEditor.MediaPlaceholder;
    var BlockControls = blockEditor.BlockControls;
    var MediaReplaceFlow = blockEditor.MediaReplaceFlow;
    var ToolbarGroup = components.ToolbarGroup;
    var InspectorControls = blockEditor.InspectorControls;
    var PanelColorSettings = blockEditor.PanelColorSettings;

    blocks.registerBlockType('audio-wave-block/audiowave', {
        title: 'Audio Wave',
        icon: el( 'svg',
            { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true', focusable: 'false' },
            el( 'rect', { x: '0',    y: '9',  width: '2.5', height: '6',  rx: '1' } ),
            el( 'rect', { x: '3.5',  y: '4',  width: '2.5', height: '16', rx: '1' } ),
            el( 'rect', { x: '7',    y: '7',  width: '2.5', height: '10', rx: '1' } ),
            el( 'rect', { x: '10.5', y: '1',  width: '2.5', height: '22', rx: '1' } ),
            el( 'rect', { x: '14',   y: '8',  width: '2.5', height: '8',  rx: '1' } ),
            el( 'rect', { x: '17.5', y: '3',  width: '2.5', height: '18', rx: '1' } ),
            el( 'rect', { x: '21',   y: '10', width: '2.5', height: '4',  rx: '1' } )
        ),
        category: 'media',
        attributes: {
            audioUrl:        { type: 'string', default: '' },
            buttonBgColor:   { type: 'string', default: '#fcb900' },
            buttonColor:     { type: 'string', default: '#000000' },
            waveformBgColor: { type: 'string', default: '#ffefb3' },
            waveColor:       { type: 'string', default: '#000000' },
            progressColor:   { type: 'string', default: '#abb8c3' },
        },
        edit: function (props) {
            var attrs = props.attributes;
            var waveformRef = useRef(null);
            var wsRef = useRef(null);
            var isPlayingState = useState(false);
            var isPlaying = isPlayingState[0];
            var setIsPlaying = isPlayingState[1];

            // Initialize WaveSurfer when audio URL is set or changes
            useEffect(function () {
                if (!attrs.audioUrl || !waveformRef.current) return;

                if (wsRef.current) wsRef.current.destroy();
                setIsPlaying(false);

                wsRef.current = WaveSurfer.create({
                    container:     waveformRef.current,
                    waveColor:     attrs.waveColor     || '#000000',
                    progressColor: attrs.progressColor || '#abb8c3',
                    barWidth:      1,
                    height:        34,
                    url:           attrs.audioUrl,
                });

                wsRef.current.on('play',   function () { setIsPlaying(true);  });
                wsRef.current.on('pause',  function () { setIsPlaying(false); });
                wsRef.current.on('finish', function () { setIsPlaying(false); });

                return function () {
                    if (wsRef.current) {
                        wsRef.current.destroy();
                        wsRef.current = null;
                    }
                };
            }, [attrs.audioUrl]);

            // Update wave colors without reloading audio
            useEffect(function () {
                if (!wsRef.current) return;
                wsRef.current.setOptions({
                    waveColor:     attrs.waveColor     || '#000000',
                    progressColor: attrs.progressColor || '#abb8c3',
                });
            }, [attrs.waveColor, attrs.progressColor]);

            var playerStyle = {};
            if (attrs.waveformBgColor) playerStyle.backgroundColor = attrs.waveformBgColor;

            var buttonStyle = {};
            if (attrs.buttonBgColor) buttonStyle.backgroundColor = attrs.buttonBgColor;
            if (attrs.buttonColor)   buttonStyle.color = attrs.buttonColor;

            return el(
                Fragment, null,
                el(
                    InspectorControls, null,
                    el(PanelColorSettings, {
                        title: 'Player Color Options',
                        initialOpen: true,
                        colorSettings: [
                            {
                                label: 'Player Background',
                                value: attrs.waveformBgColor,
                                onChange: function (value) { props.setAttributes({ waveformBgColor: value || '#ffefb3' }); },
                            },
                            {
                                label: 'Button',
                                value: attrs.buttonBgColor,
                                onChange: function (value) { props.setAttributes({ buttonBgColor: value || '#fcb900' }); },
                            },
                            {
                                label: 'Button Play Symbol',
                                value: attrs.buttonColor,
                                onChange: function (value) { props.setAttributes({ buttonColor: value || '#000000' }); },
                            },
                            {
                                label: 'Audio Waveform (Unplayed)',
                                value: attrs.waveColor,
                                onChange: function (value) { props.setAttributes({ waveColor: value || '#000000' }); },
                            },
                            {
                                label: 'Audio Waveform (Played)',
                                value: attrs.progressColor,
                                onChange: function (value) { props.setAttributes({ progressColor: value || '#abb8c3' }); },
                            },
                        ],
                    })
                ),
                attrs.audioUrl
                    ? el(
                        BlockControls, null,
                        el(ToolbarGroup, null,
                            el(MediaReplaceFlow, {
                                mediaURL:     attrs.audioUrl,
                                allowedTypes: ['audio'],
                                accept:       'audio/*',
                                onSelect:     function (media) { props.setAttributes({ audioUrl: media.url }); },
                                onSelectURL:  function (url)   { props.setAttributes({ audioUrl: url }); },
                                onReset:      function ()      { props.setAttributes({ audioUrl: '' }); },
                            })
                        )
                      )
                    : null,
                el(
                    'div', { className: 'audio-wave-block-editor' },
                    attrs.audioUrl
                        ? el(
                            'div', { className: 'audiowave-player', style: playerStyle },
                            el('button', {
                                className:    'audiowave-play-btn' + (isPlaying ? ' playing' : ''),
                                style:        buttonStyle,
                                'aria-label': isPlaying ? 'Pause' : 'Play',
                                onClick:      function () { if (wsRef.current) wsRef.current.playPause(); },
                            }),
                            el('div', { className: 'audiowave-waveform', ref: waveformRef })
                          )
                        : el(MediaPlaceholder, {
                            icon: 'format-audio',
                            labels: { title: 'Audio Wave' },
                            allowedTypes: ['audio'],
                            accept: 'audio/*',
                            onSelect:    function (media) { props.setAttributes({ audioUrl: media.url }); },
                            onSelectURL: function (url)   { props.setAttributes({ audioUrl: url }); },
                          })
                )
            );
        },
        save: function (props) {
            var attrs = props.attributes;

            var playerProps = { className: 'audiowave-player' };
            if (attrs.waveformBgColor) playerProps.style = { backgroundColor: attrs.waveformBgColor };

            var buttonProps = { className: 'audiowave-play-btn', 'aria-label': 'Play' };
            var buttonStyle = {};
            if (attrs.buttonBgColor) buttonStyle.backgroundColor = attrs.buttonBgColor;
            if (attrs.buttonColor)   buttonStyle.color = attrs.buttonColor;
            if (Object.keys(buttonStyle).length) buttonProps.style = buttonStyle;

            var waveformProps = { className: 'audiowave-waveform', 'data-audio': attrs.audioUrl };
            if (attrs.waveColor)     waveformProps['data-wave-color']     = attrs.waveColor;
            if (attrs.progressColor) waveformProps['data-progress-color'] = attrs.progressColor;

            return el(
                'div', playerProps,
                el('button', buttonProps),
                el('div', waveformProps)
            );
        },
    });
})(window.wp.blocks, window.wp.element, window.wp.blockEditor, window.wp.components);
