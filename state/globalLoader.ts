import {create} from 'zustand';

interface PaymentState {
  show: boolean;
  set: (isModalVisible: boolean) => void;
  toggle: () => void;
}

const useGlobalLoader = create<PaymentState>()(set => ({
  show: false,
  set: (show: boolean) => set({show}),
  toggle: () => set(state => ({show: !state.show})),
}));

export default useGlobalLoader;
