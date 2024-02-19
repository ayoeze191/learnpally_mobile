import {create} from 'zustand';

interface PaymentState {
  isModalVisible: boolean;
  setIsModalVisible: (isModalVisible: boolean) => void;
  toggleModalVisible: () => void;
}

const usePaymentStore = create<PaymentState>()(set => ({
  isModalVisible: false,
  setIsModalVisible: (isModalVisible: boolean) => set({isModalVisible}),
  toggleModalVisible: () =>
    set(state => ({isModalVisible: !state.isModalVisible})),
}));

export default usePaymentStore;
