function chromeFetch(url) {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: 'get_maps', url }, response => {
            console.log(response);

            if (!response?.ok) return resolve([]);

            const maps = response.maps;
            resolve(maps);
        });
    });
}

async function OnRequest(ids = new Set()) {
    /**@type {[{beatmapset_id: number, state:number}]} */
    const list = await chromeFetch(`http://127.0.0.1:61342/beatmapsets?ids=${[...ids].toString()}`);

    list.forEach(({ beatmapset_id, state }) => {
        const element = document.querySelector(`a[href="https://osu.ppy.sh/beatmapsets/${beatmapset_id}"]`)
            .closest('.beatmapset-panel');

        element.classList.remove('marked', 'removed');

        if (state === 1)
            element.classList.add('marked');
        else
            element.classList.add('removed');
    });
}

function Startup(links = new Set()) {
    const ids = new Set();

    links.forEach((link) => {
        const id = link.split("/beatmapsets/")[1]?.split("/")[0];
        ids.add(id);
    });

    OnRequest(ids);
}

window.addEventListener('load', () => {
    const set = new Set();

    document.querySelectorAll('.beatmapsets__items a.beatmapset-panel__cover-container[href]').forEach((element) => {
        set.add(element.getAttribute("href"));
    })

    Startup(set)
})

const observer = new MutationObserver((mutation) => {

    mutation = mutation.filter(x => x.addedNodes.length > 0);

    if (mutation.length === 0) return;

    const setIds = new Set();

    mutation.forEach(({ addedNodes }) => {
        addedNodes.forEach(el => {
            el.querySelectorAll('a[href]').forEach(el => {
                const url = el.getAttribute("href");
                const id = url.split("/beatmapsets/")[1]?.split("/")[0];

                if (id) {
                    setIds.add(id);
                }
            })
        })
    })

    OnRequest(setIds);
});

observer.observe(document.querySelector('.beatmapsets__items'), {
    childList: true,
    subtree: true
});

const observerBeatmapsets = new MutationObserver((mutation) => {
    console.log('Обновление в выборе типа просмотра');

    observer.disconnect();

    observer.observe(document.querySelector('.beatmapsets__items'), {
        childList: true,
        subtree: true
    });
});

observerBeatmapsets.observe(document.querySelector('.beatmapsets'), {
    childList: true,
    subtree: false,
    attributes: false,
})