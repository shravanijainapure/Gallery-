// We will update image paths once images are generated.
const images = [
    {
        id: 1,
        url: 'nature_forest.png',
        category: 'nature',
        title: 'Misty Green Forest'
    },
    {
        id: 2,
        url: 'nature_mountain.png',
        category: 'nature',
        title: 'Alpine Lake Sunrise'
    },
    {
        id: 3,
        url: 'arch_modern.png',
        category: 'architecture',
        title: 'Glass Skyscraper'
    },
    {
        id: 4,
        url: 'arch_bridge.png',
        category: 'architecture',
        title: 'Stone Twilight Bridge'
    },
    {
        id: 5,
        url: 'animal_tiger.png',
        category: 'animals',
        title: 'Bengal Tiger'
    },
    {
        id: 6,
        url: 'animal_eagle.png',
        category: 'animals',
        title: 'Soaring Bald Eagle'
    }
];

// Dynamically add more placeholder images to reach 20 per category
const categories = ['nature', 'architecture', 'animals'];
let nextImageId = 7;

categories.forEach(category => {
    // We already have 2 per category, need 18 more
    for (let i = 1; i <= 18; i++) {
        images.push({
            id: nextImageId,
            url: `https://loremflickr.com/800/800/${category}?lock=${nextImageId}`,
            category: category,
            title: `${category.charAt(0).toUpperCase() + category.slice(1)} Gallery ${i + 2}`
        });
        nextImageId++;
    }
});

let currentImageIndex = 0;
let currentDisplayedImages = [...images]; // Images currently visible after filtering

document.addEventListener('DOMContentLoaded', () => {
    const galleryContainer = document.getElementById('gallery');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('close-lightbox');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    // New Feature elements
    const uploadForm = document.getElementById('upload-form');
    const imageUpload = document.getElementById('image-upload');
    const imageTitle = document.getElementById('image-title');
    const imageCategory = document.getElementById('image-category');
    const playPauseBtn = document.getElementById('play-pause-btn');

    let isPlaying = false;
    let slideshowInterval = null;

    // Render Gallery Images
    function renderGallery(imagesToRender) {
        galleryContainer.innerHTML = '';
        currentDisplayedImages = imagesToRender;
        
        if (imagesToRender.length === 0) {
            galleryContainer.innerHTML = `<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted)">No images found.</p>`;
            return;
        }

        imagesToRender.forEach((imgData, index) => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            // Slight delay for stagger effect
            item.style.animationDelay = `${index * 0.05}s`;
            
            item.innerHTML = `
                <img src="${imgData.url}" alt="${imgData.title}" loading="lazy">
                <button class="delete-btn" aria-label="Delete Image"><i class="fas fa-trash"></i></button>
                <div class="item-overlay">
                    <h3>${imgData.title}</h3>
                    <p>${imgData.category}</p>
                </div>
            `;

            // Delete Image Logic
            const deleteBtn = item.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // prevent lightbox from opening
                const globalIndex = images.findIndex(img => img.id === imgData.id);
                if (globalIndex > -1) {
                    images.splice(globalIndex, 1);
                    // Reapply active filter
                    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
                    if (activeFilter === 'all') renderGallery(images);
                    else renderGallery(images.filter(img => img.category === activeFilter));
                }
            });

            // Open Lightbox on click
            item.addEventListener('click', () => openLightbox(index));

            galleryContainer.appendChild(item);
        });
    }

    // Upload Image Logic
    if (uploadForm) {
        uploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const file = imageUpload.files[0];
            if(!file) return;

            const url = URL.createObjectURL(file);
            const newImage = {
                id: Date.now(),
                url: url,
                category: imageCategory.value,
                title: imageTitle.value
            };

            images.unshift(newImage); // add to top
            
            // Reapply active filter
            const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
            if (activeFilter === 'all') {
                renderGallery(images);
            } else if (activeFilter === newImage.category) {
                renderGallery(images.filter(img => img.category === activeFilter));
            }

            uploadForm.reset();
        });
    }

    // Filter Logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            e.target.classList.add('active');

            const filter = e.target.dataset.filter;
            if (filter === 'all') {
                renderGallery(images);
            } else {
                const filtered = images.filter(img => img.category === filter);
                renderGallery(filtered);
            }
        });
    });

    // Lightbox Logic
    function openLightbox(index) {
        currentImageIndex = index;
        updateLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        pauseSlideshow(); // stop autoplay if running
    }

    function updateLightboxContent() {
        const imgData = currentDisplayedImages[currentImageIndex];
        lightboxImg.src = imgData.url;
        lightboxImg.alt = imgData.title;
        lightboxCaption.textContent = imgData.title;
    }

    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % currentDisplayedImages.length;
        updateLightboxContent();
        resetSlideshowIfPlaying();
    }

    function showPrevImage() {
        currentImageIndex = (currentImageIndex - 1 + currentDisplayedImages.length) % currentDisplayedImages.length;
        updateLightboxContent();
        resetSlideshowIfPlaying();
    }

    // Slideshow Auto-Play Logic
    function toggleSlideshow(e) {
        if(e) e.stopPropagation();
        if (isPlaying) pauseSlideshow();
        else playSlideshow();
    }

    function playSlideshow() {
        isPlaying = true;
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        slideshowInterval = setInterval(showNextImage, 3000);
    }

    function pauseSlideshow() {
        isPlaying = false;
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        if (slideshowInterval) clearInterval(slideshowInterval);
    }
    
    function resetSlideshowIfPlaying() {
        if (isPlaying) {
            pauseSlideshow();
            playSlideshow();
        }
    }

    // Lightbox Event Listeners
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', showNextImage);
    prevBtn.addEventListener('click', showPrevImage);
    if(playPauseBtn) playPauseBtn.addEventListener('click', toggleSlideshow);

    // Close on overlay click
    lightbox.querySelector('.lightbox-overlay').addEventListener('click', closeLightbox);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') showNextImage();
        if (e.key === 'ArrowLeft') showPrevImage();
    });

    // Initial render
    renderGallery(images);
});
