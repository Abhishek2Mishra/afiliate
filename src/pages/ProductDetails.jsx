import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Modal, Alert, Spinner } from 'react-bootstrap';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { useAuth } from '../hooks/useAuth';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { getProductById, loading: productsLoading } = useProducts();
  const { createOrder } = useOrders();
  
  const [showModal, setShowModal] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const product = getProductById(id);

  if (!isAuthenticated) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="warning">
          Please log in to view product details and track orders.
        </Alert>
        <Button variant="primary" onClick={() => navigate('/auth')}>
          Login
        </Button>
      </Container>
    );
  }

  if (productsLoading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading product...</p>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-5">
        <Alert variant="danger">Product not found!</Alert>
        <Button variant="primary" onClick={() => navigate('/')}>
          Back to Products
        </Button>
      </Container>
    );
  }

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      await createOrder(product.id, {
        orderId: orderId.trim(),
        orderDate
      });

      setShowModal(false);
      setShowSuccess(true);
      setOrderId('');
      
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/orders');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="text-warning">★</span>);
    }
    
    if (hasHalfStar) {
      stars.push(<span key="half" className="text-warning">☆</span>);
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="text-muted">☆</span>);
    }
    
    return stars;
  };

  return (
    <Container className="py-4">
      {showSuccess && (
        <Alert variant="success" className="text-center">
          <strong>Success!</strong> Order added successfully! Redirecting to My Orders...
        </Alert>
      )}
      
      <Button 
        variant="outline-primary" 
        className="mb-4"
        onClick={() => navigate('/')}
      >
        ← Back to Products
      </Button>

      <Row>
        <Col md={6}>
          <Card>
            <Card.Img 
              variant="top" 
              src={product.image} 
              alt={product.title}
              style={{ height: '400px', objectFit: 'cover' }}
            />
          </Card>
        </Col>
        
        <Col md={6}>
          <Card className="h-100">
            <Card.Body className="d-flex flex-column">
              <Card.Title as="h2">{product.title}</Card.Title>
              
              <div className="mb-3">
                <span className="h4 text-success">${product.price}</span>
              </div>
              
              <div className="mb-3">
                <div className="d-flex align-items-center">
                  <div className="me-2">
                    {renderStars(product.rating)}
                  </div>
                  <span className="text-muted">({product.rating}/5)</span>
                </div>
              </div>
              
              <Card.Text className="flex-grow-1">
                {product.description}
              </Card.Text>
              
              <div className="d-grid gap-2">
                <Button 
                  variant="warning" 
                  size="lg"
                  href={product.affiliate_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buy on Amazon
                </Button>
                
                <Button 
                  variant="success" 
                  onClick={() => setShowModal(true)}
                >
                  I Already Ordered This - Track Order
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Order Details</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleOrderSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>Order ID</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter your Amazon order ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
                disabled={submitting}
              />
              <Form.Text className="text-muted">
                You can find this in your Amazon order confirmation email
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Order Date</Form.Label>
              <Form.Control
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                required
                disabled={submitting}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => setShowModal(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Adding Order...' : 'Add Order'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ProductDetails;