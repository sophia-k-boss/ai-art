(function () {
    var openButton = document.getElementById('menu-open');
    var closeButton = document.getElementById('menu-close');
    var sidebar = document.getElementById('sidebar');
    var gallery = document.getElementById('gallery');
    var folderVideos = {
        'Follow Me - Video Edit': 'https://player.vimeo.com/video/1254671241?h=c495aaa183',
        'Worlds - Composite': [
            'https://player.vimeo.com/video/1255987406?autopause=0&player_id=0&app_id=58479&quality=720p',
            'https://player.vimeo.com/video/1255993551?autopause=0&player_id=0&app_id=58479&quality=1080p'
        ]
    };
    var folderNotes = {
        'Follow Me - Video Edit': 'full resolution availible in video settings'
    };
    var folderCoverOnly = {
        'ComfyUI Prompt Generator': true
    };
    var folderCentered = {
        'ComfyUI Prompt Generator': true
    };
    var folderLast = {
        'ComfyUI Prompt Generator': true
    };
    var folderCompact = {
        'Follow Me - Video Edit': true,
        'Worlds - Composite': true
    };
    var detailNote = document.getElementById('detail-note');
    var detailPrev = document.getElementById('detail-prev');
    var detailNext = document.getElementById('detail-next');
    var detail = document.getElementById('detail');
    var detailTitle = document.getElementById('detail-title');
    var detailImages = document.getElementById('detail-images');
    var resume = document.getElementById('resume');
    var resumeProductions = document.getElementById('resume-productions');
    var renderedResume = null;
    var siteTitle = document.title;
    var renderedFolders = null;

    document.body.classList.toggle('layout-blocks', (window.siteConfig || {}).layout === 'blocks');

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        openButton.setAttribute('aria-expanded', String(open));
        sidebar.setAttribute('aria-hidden', String(!open));
    }

    openButton.addEventListener('click', function () {
        setMenu(true);
    });

    closeButton.addEventListener('click', function () {
        setMenu(false);
    });

    function closeMenuOnClick(event) {
        if (document.body.classList.contains('menu-open')) {
            event.preventDefault();
            setMenu(false);
        }
    }

    function getFolders() {
        var folders = window.galleryFolders || [];
        var orderedFolders = folders.filter(function (folder) {
            return !folderLast[folder.name];
        }).concat(folders.filter(function (folder) {
            return folderLast[folder.name];
        }));

        return orderedFolders.map(function (folder, index) {
            return { folder: folder, index: index };
        }).sort(function (left, right) {
            var leftMatch = left.folder.name.match(/^(\d+)_/);
            var rightMatch = right.folder.name.match(/^(\d+)_/);

            var leftOrder = leftMatch ? Number(leftMatch[1]) : Number.POSITIVE_INFINITY;
            var rightOrder = rightMatch ? Number(rightMatch[1]) : Number.POSITIVE_INFINITY;

            return leftOrder - rightOrder || left.index - right.index;
        }).map(function (item) {
            return item.folder;
        });
    }

    function imagePath(folder, name) {
        return encodeURIComponent(folder.name) + '/' + encodeURIComponent(name);
    }

    function findFolder() {
        var hash = window.location.hash;
        var name;
        var match = null;

        if (hash.length < 2) {
            return null;
        }

        try {
            name = decodeURIComponent(hash.slice(1));
        } catch (error) {
            return null;
        }

        getFolders().forEach(function (folder) {
            if (folder.name === name) {
                match = folder;
            }
        });

        return match;
    }

    function showRoute(scroll) {
        var folder = findFolder();

        if (window.location.hash === '#resume') {
            gallery.hidden = true;
            detail.hidden = true;
            detailImages.innerHTML = '';
            resume.hidden = false;
            document.title = 'Productions | ' + siteTitle;

            if (scroll) {
                window.scrollTo(0, 0);
            }
            return;
        }

        resume.hidden = true;

        if (!folder) {
            detail.hidden = true;
            detailImages.innerHTML = '';
            gallery.hidden = false;
            document.title = siteTitle;
            return;
        }

        detailTitle.textContent = folderTitle(folder);
        detailNote.textContent = folderSetting(folderNotes, folder) || '';
        detailNote.hidden = !folderSetting(folderNotes, folder);
        detail.classList.toggle('detail-centered', !!folderSetting(folderCentered, folder));
        detail.classList.toggle('detail-compact', !!folderSetting(folderCompact, folder));

        var entries = getFolders().filter(function (item) {
            return item.images && item.images.length;
        });
        var index = entries.indexOf(folder);

        detailPrev.href = '#' + encodeURIComponent(entries[(index - 1 + entries.length) % entries.length].name);
        detailNext.href = '#' + encodeURIComponent(entries[(index + 1) % entries.length].name);
        detailImages.innerHTML = '';
        if (folderSetting(folderVideos, folder)) {
            var configuredVideos = folderSetting(folderVideos, folder);
            var videos = Array.isArray(configuredVideos) ? configuredVideos : [configuredVideos];

            videos.forEach(function (source) {
                var video = document.createElement('iframe');

                video.src = source;
                video.title = folder.name;
                video.referrerPolicy = 'strict-origin-when-cross-origin';
                video.allow = 'autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share';
                video.allowFullscreen = true;
                detailImages.appendChild(video);
            });
        }
        folder.images.slice(folderSetting(folderCoverOnly, folder) && folder.images.length > 1 ? 1 : 0).forEach(function (name) {
            var image = document.createElement('img');

            image.onerror = function () {
                image.remove();
            };
            image.src = imagePath(folder, name);
            image.alt = folder.name;
            image.loading = 'lazy';
            detailImages.appendChild(image);
        });
        document.title = folder.name + ' | ' + siteTitle;

        gallery.hidden = true;
        detail.hidden = false;

        if (scroll) {
            window.scrollTo(0, 0);
        }
    }

    function addTile(folder) {
        var tile = document.createElement('a');
        var image = document.createElement('img');
        var overlay = document.createElement('span');
        var label = document.createElement('span');

        tile.className = 'tile';
        tile.href = '#' + encodeURIComponent(folder.name);

        image.onerror = function () {
            tile.remove();
        };
        image.onload = function () {
            var ratio = image.naturalHeight / image.naturalWidth;
            var wide = image.naturalWidth / image.naturalHeight >= 1.5;

            tile.classList.toggle('tile-wide', wide);
            tile.style.setProperty('--rows', Math.round((wide ? 3 : 2) * ratio * 16));
            tile.style.setProperty('--rows-medium', Math.round((wide ? 2 : 1) * ratio * 16));
        };
        image.src = imagePath(folder, folder.images[0]);
        image.alt = folder.name;

        overlay.className = 'tile-overlay';
        label.className = 'tile-label';
        label.textContent = folderTitle(folder);

        overlay.appendChild(label);
        tile.appendChild(image);
        tile.appendChild(overlay);
        gallery.appendChild(tile);
    }

    function loadFolders() {
        var folders = getFolders();
        var key = JSON.stringify(folders);

        if (key === renderedFolders) {
            return false;
        }

        renderedFolders = key;
        gallery.innerHTML = '';
        folders.forEach(function (folder) {
            if (folder.images && folder.images.length) {
                addTile(folder);
            }
        });
        return true;
    }

    function addProduction(item) {
        var production = document.createElement('article');
        var image = document.createElement('img');
        var list = document.createElement('dl');

        production.className = 'production';

        image.onerror = function () {
            image.remove();
        };
        image.src = 'Menu/Resume/posters/' + encodeURIComponent(item.poster);
        image.alt = item.title || '';

        [
            [item.type, item.title],
            ['Year', item.year],
            ['Role', item.role],
            ['Company', item.company]
        ].forEach(function (row) {
            var label = document.createElement('dt');
            var value = document.createElement('dd');

            label.textContent = row[0] || '';
            value.textContent = row[1] || '';
            list.appendChild(label);
            list.appendChild(value);
        });

        production.appendChild(image);
        production.appendChild(list);
        resumeProductions.appendChild(production);
    }

    function loadResume() {
        var data = window.resumeData || null;
        var key = JSON.stringify(data);

        if (key === renderedResume) {
            return;
        }

        renderedResume = key;
        resumeProductions.innerHTML = '';
        ((data && data.productions) || []).forEach(addProduction);
    }

    function refreshFolders() {
        var script = document.createElement('script');

        script.src = 'images.js?t=' + Date.now();
        script.onload = function () {
            script.remove();
            loadResume();
            if (loadFolders()) {
                showRoute(false);
            }
        };
        script.onerror = function () {
            script.remove();
        };
        document.body.appendChild(script);
    }

    gallery.addEventListener('click', closeMenuOnClick);
    detail.addEventListener('click', closeMenuOnClick);
    resume.addEventListener('click', closeMenuOnClick);
    window.addEventListener('hashchange', function () {
        setMenu(false);
        showRoute(true);
    });
    loadFolders();
    loadResume();
    showRoute(true);
    if (window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) {
        setInterval(refreshFolders, 2000);
    }

    document.addEventListener('keydown', function (event) {
        if (!detail.hidden && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            (event.key === 'ArrowLeft' ? detailPrev : detailNext).click();
            return;
        }

        if (event.key === 'Escape') {
            setMenu(false);
        }
    });

    function displayFolderName(name) {
        return name.replace(/^\d+_+/, '').replace(/^_+/, '');
    }

    function folderTitle(folder) {
        return displayFolderName(folder.title || folder.name);
    }

    function folderSetting(settings, folder) {
        return settings[folder.name] || settings[folderTitle(folder)];
    }
})();
