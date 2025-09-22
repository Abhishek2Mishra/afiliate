import { ProgressBar } from 'react-bootstrap';

const OrderProgressBar = ({ status }) => {
  const getProgress = (status) => {
    switch (status) {
      case 'ordered':
        return 33;
      case 'shipped':
        return 66;
      case 'delivered':
        return 100;
      default:
        return 0;
    }
  };

  const getVariant = (status) => {
    switch (status) {
      case 'ordered':
        return 'warning';
      case 'shipped':
        return 'info';
      case 'delivered':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'ordered':
        return '📋 Ordered';
      case 'shipped':
        return '🚚 Shipped';
      case 'delivered':
        return '✅ Delivered';
      default:
        return 'Unknown';
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between mb-2">
        <small className="text-muted">Progress</small>
        <small className="fw-bold">{getStatusText(status)}</small>
      </div>
      <ProgressBar 
        now={getProgress(status)} 
        variant={getVariant(status)}
        className="mb-2"
      />
      <div className="d-flex justify-content-between">
        <small className={status === 'ordered' ? 'text-warning fw-bold' : 'text-muted'}>
          Ordered
        </small>
        <small className={status === 'shipped' ? 'text-info fw-bold' : 'text-muted'}>
          Shipped
        </small>
        <small className={status === 'delivered' ? 'text-success fw-bold' : 'text-muted'}>
          Delivered
        </small>
      </div>
    </div>
  );
};

export default OrderProgressBar;