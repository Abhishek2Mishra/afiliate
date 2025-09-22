import { Container, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../hooks/useAuth';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';

const Products = () => {
  const { isAuthenticated } = useAuth();
  const { products, loading, error } = useProducts();

  if (!isAuthenticated) {
    return (
      <Container className="py-5 text-center">
        <h2>Welcome to Amazon Affiliate Tracker</h2>
        <p className="lead">Please log in to view and track affiliate products.</p>
        <Link to="/auth" className="btn btn-primary btn-lg">
          Login / Sign Up
        </Link>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-2">Loading products...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading products: {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="text-center mb-3">Amazon Affiliate Products</h1>
        <Alert variant="info" className="text-center">
          <strong>💡 Pro Tip:</strong> Click on any product to view details and track your orders!
        </Alert>
      </div>
      
      <Row className="g-4">
        {products.map(product => (
          <Col key={product.id} xs={12} sm={6} lg={4}>
            <ProductCard product={product} />
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Products;