try {
    console.log('Attempting to require featureRoutes...');
    const routes = require('./routes/featureRoutes');
    console.log('Success!');
} catch (err) {
    console.error('FAILED:', err.stack);
}
