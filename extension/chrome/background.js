chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {
        if (message.type === 'get_maps') {

            fetch(message.url)
                .then(r => r.json())
                .then(data => {

                    sendResponse({
                        ok: true,
                        maps: data
                    });

                })
                .catch(error => {

                    console.error(error);

                    sendResponse({
                        ok: false
                    });

                });

            return true;
        }
    }
);