import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import fetchImages from './unsplash-api.js';
import SearchBar from './components/SearchBar/SearchBar.jsx';
import ImageGallery from './components/ImageGallery/ImageGallery.jsx';
import Loader from './components/Loader/Loader.jsx';
import ErrorMessage from './components/ErrorMessage/ErrorMessage.jsx';
import LoadMoreBtn from './components/LoadMoreBtn/LoadMoreBtn.jsx';
import ImageModal from './components/ImageModal/ImageModal.jsx';

export default function App() {
  const [images, setImages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(null);
  const [totalPages, setTotalPages] = useState(0);

  const handleSearchSubmit = (newQuery) => {
    if (newQuery === searchQuery) return;
    setSearchQuery(newQuery);
    setImages([]);
    setCurrentPage(1); 
  };

  useEffect(() => {
    if (!searchQuery) return;

    const loadImages = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const data = await fetchImages(searchQuery, currentPage);

        setImages((prevImages) => 
          currentPage === 1 ? data.results : [...prevImages, ...data.results]
        );
        
        setTotalPages(data.total_pages);
        
        if (data.results.length === 0 && currentPage === 1) {
          toast.error("Üzgünüz, aramanızla eşleşen görsel bulunamadı.");
        }
      } catch {
        setHasError(true);
        toast.error("Görseller yüklenirken bir hata oluştu!");
      } finally {
        setIsLoading(false);
      }
    };

    loadImages();
  }, [searchQuery, currentPage]);

  const handleOpenModal = (image) => {
    setActiveImage(image);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveImage(null);
  };

  return (
    <div>
      <Toaster position="top-right" />
      
      <SearchBar onSubmit={handleSearchSubmit} />

      {hasError && <ErrorMessage />}

      {images.length > 0 && (
        <ImageGallery items={images} onImageClick={handleOpenModal} />
      )}

      {isLoading && <Loader />}

      {images.length > 0 && !isLoading && currentPage < totalPages && (
        <LoadMoreBtn onClick={() => setCurrentPage((prev) => prev + 1)} />
      )}

      <ImageModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        selectedImage={activeImage}
      />
    </div>
  );
}