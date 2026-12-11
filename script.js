(function () {
    var openButton = document.getElementById('menu-open');
    var closeButton = document.getElementById('menu-close');
    var sidebar = document.getElementById('sidebar');
    var gallery = document.getElementById('gallery');
    var detail = document.getElementById('detail');
    var detailTitle = document.getElementById('detail-title');
    var detailImages = document.getElementById('detail-images');
    var siteTitle = document.title;
    var renderedFolders = null;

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
        return window.galleryFolders || [];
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

        if (!folder) {
            detail.hidden = true;
            gallery.hidden = false;
            document.title = siteTitle;
            return;
        }

        detailTitle.textContent = folder.name;
        detailImages.innerHTML = '';
        folder.images.forEach(function (name) {
            var image = document.createElement('img');

            image.onerror = function () {
                image.remove();
            };
            image.src = imagePath(folder, name);
            image.alt = folder.name;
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
        image.src = imagePath(folder, folder.images[0]);
        image.alt = folder.name;

        overlay.className = 'tile-overlay';
        label.className = 'tile-label';
        label.textContent = folder.name;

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

    function refreshFolders() {
        var script = document.createElement('script');

        script.src = 'images.js?t=' + Date.now();
        script.onload = function () {
            script.remove();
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
    window.addEventListener('hashchange', function () {
        showRoute(true);
    });
    loadFolders();
    showRoute(true);
    setInterval(refreshFolders, 2000);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            setMenu(false);
        }
    });
})();
