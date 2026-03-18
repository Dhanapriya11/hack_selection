import { motion } from 'framer-motion';

const AnimatedButton = ({ children, className = '', ...props }) => (
  <motion.button
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.97 }}
    className={`rounded-xl px-5 py-2.5 font-semibold text-sm transition-all duration-200 ${className}`}
    {...props}
  >
    {children}
  </motion.button>
);

export default AnimatedButton;
