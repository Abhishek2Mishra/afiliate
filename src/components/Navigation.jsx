import React from 'react';
import { Navbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';

const Navigation = () => {
  const { user, profile, signOut, isAuthenticated, isAdmin } = useAuth();

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <LinkContainer to="/">
          <Navbar.Brand>Amazon Affiliate Tracker</Navbar.Brand>
        </LinkContainer>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {isAuthenticated && (
              <>
                {!isAdmin && (
                  <LinkContainer to="/products">
                    <Nav.Link>Products</Nav.Link>
                  </LinkContainer>
                )}
                <LinkContainer to="/orders">
                  <Nav.Link>My Orders</Nav.Link>
                </LinkContainer>
                {isAdmin && (
                  <LinkContainer to="/admin">
                    <Nav.Link>
                      Admin Dashboard 
                      <Badge bg="warning" className="ms-1">Admin</Badge>
                    </Nav.Link>
                  </LinkContainer>
                )}
              </>
            )}
          </Nav>
          
          <Nav>
            {isAuthenticated ? (
              <div className="d-flex align-items-center">
                <span className="text-light me-3">
                  Welcome, {profile?.display_name || user?.email}
                  {isAdmin && (
                    <Badge bg="warning" className="ms-2">Admin</Badge>
                  )}
                </span>
                <Button 
                  variant="outline-light" 
                  size="sm" 
                  onClick={signOut}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-outline-light btn-sm">
                Login
              </Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;