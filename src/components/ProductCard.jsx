import { Card, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/product/${product.id}`);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push('⭐');
    }
    if (hasHalfStar) {
      stars.push('⭐');
    }
    
    return stars.join('');
  };

  return (
    <Card className="h-100 shadow-sm">
      <Card.Img 
        variant="top" 
        src={product.image} 
        style={{ height: '200px', objectFit: 'cover' }}
        alt={product.title}
      />
      <Card.Body className="d-flex flex-column">
        <Card.Title className="h6">{product.title}</Card.Title>
        <div className="mb-2">
          <span className="text-warning me-2">{renderStars(product.rating)}</span>
          <small className="text-muted">({product.rating})</small>
        </div>
        <div className="mb-3">
          <Badge bg="success" className="fs-6">${product.price}</Badge>
        </div>
        <div className="mt-auto">
          <Button 
            variant="outline-primary" 
            className="w-100"
            onClick={handleViewDetails}
          >
            View Details
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;