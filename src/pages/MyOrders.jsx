import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert, Spinner } from 'react-bootstrap';
import { useOrders } from '../hooks/useOrders';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import OrderProgressBar from '../components/OrderProgressBar';

const MyOrders = () => {
  const { isAuthenticated } = useAuth();
  const { orders, loading, error, updateOrderStatus, updateOrderReview } = useOrders();

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthenticated) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="warning">
          Please log in to view your orders.
        </Alert>
        <Link to="/auth" className="btn btn-primary">
          Login
        </Link>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading orders...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading orders: {error}
        </Alert>
      </Container>
    );
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (selectedOrder && review.trim()) {
      setSubmitting(true);
      try {
        await updateOrderReview(selectedOrder.id, review.trim(), rating);
        setShowReviewModal(false);
        setReview('');
        setRating(5);
        setSelectedOrder(null);
      } catch (err) {
        console.error('Error updating review:', err);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const openReviewModal = (order) => {
    setSelectedOrder(order);
    setReview(order.review || '');
    setRating(order.user_rating || 5);
    setShowReviewModal(true);
  };

  if (orders.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h2>No Orders Yet</h2>
        <p className="text-muted">Start shopping for affiliate products to track your orders!</p>
        <Link to="/" className="btn btn-primary">
          Browse Products
        </Link>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Orders</h1>
        <small className="text-muted">{orders.length} total orders</small>
      </div>

      <Row className="g-4">
        {orders.map(order => {
          const product = order.products;
          
          return (
            <Col key={order.id} xs={12}>
              <Card>
                <Card.Body>
                  <Row className="align-items-center">
                    <Col md={2}>
                      <img 
                        src={product?.image} 
                        alt={product?.title}
                        className="img-fluid rounded"
                        style={{ maxHeight: '100px', objectFit: 'cover' }}
                      />
                    </Col>
                    
                    <Col md={4}>
                      <h5 className="mb-1">{product?.title}</h5>
                      <p className="text-success mb-1">${product?.price}</p>
                      <small className="text-muted">
                        Order ID: {order.order_external_id} | Ordered: {new Date(order.order_date).toLocaleDateString()}
                      </small>
                    </Col>
                    
                    <Col md={4}>
                      <OrderProgressBar status={order.status} />
                      <div className="mt-2">
                        {order.status === 'ordered' && (
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            onClick={() => handleStatusUpdate(order.id, 'shipped')}
                          >
                            Mark as Shipped
                          </Button>
                        )}
                        {order.status === 'shipped' && (
                          <Button 
                            size="sm" 
                            variant="outline-success"
                            onClick={() => handleStatusUpdate(order.id, 'delivered')}
                          >
                            Mark as Delivered
                          </Button>
                        )}
                      </div>
                    </Col>
                    
                    <Col md={2} className="text-end">
                      {order.status === 'delivered' && (
                        <Button 
                          variant="outline-warning" 
                          size="sm"
                          onClick={() => openReviewModal(order)}
                        >
                          {order.review ? 'Edit Review' : 'Add Review'}
                        </Button>
                      )}
                    </Col>
                  </Row>
                  
                  {order.review && (
                    <Row className="mt-3">
                      <Col>
                        <div className="bg-light p-3 rounded">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <strong>My Review:</strong>
                            <div>
                              {[...Array(5)].map((_, i) => (
                                <span 
                                  key={i} 
                                  className={i < order.user_rating ? 'text-warning' : 'text-muted'}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="mb-0">{order.review}</p>
                          <small className="text-muted">
                            Reviewed on: {new Date(order.reviewed_at).toLocaleDateString()}
                          </small>
                        </div>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedOrder?.review ? 'Edit Review' : 'Add Review'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleReviewSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <div className="d-flex align-items-center">
                {[1, 2, 3, 4, 5].map(star => (
                  <Button
                    key={star}
                    variant="link"
                    className={`p-0 me-1 ${star <= rating ? 'text-warning' : 'text-muted'}`}
                    onClick={() => setRating(star)}
                    type="button"
                    style={{ fontSize: '1.5rem', textDecoration: 'none' }}
                    disabled={submitting}
                  >
                    ★
                  </Button>
                ))}
                <span className="ms-2">({rating}/5)</span>
              </div>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Review</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Share your experience with this product..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                required
                disabled={submitting}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => setShowReviewModal(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={submitting}
            >
              {submitting 
                ? 'Saving...' 
                : selectedOrder?.review 
                  ? 'Update Review' 
                  : 'Submit Review'
              }
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default MyOrders;