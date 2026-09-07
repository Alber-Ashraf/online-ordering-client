import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

// Angular Material Imports
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PaymentMethod } from '../../../models/order.model';

@Component({
  selector: 'app-checkout-page',
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatStepperModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatRadioModule, MatCardModule, MatProgressSpinnerModule, MatIconModule, MatDividerModule
  ],
  templateUrl: './checkout-page.component.html',
  styleUrls: ['./checkout-page.component.scss']
})
export class CheckoutPageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  public cartService = inject(CartService);
  private orderService = inject(OrderService);
  private notification = inject(NotificationService);

  isSubmitting = signal(false);

  // Step 1: Delivery Form
  deliveryForm: FormGroup = this.fb.group({
    ShippingAddress: ['', [Validators.required, Validators.minLength(10)]]
  });

  // Step 2: Payment Form
  paymentForm: FormGroup = this.fb.group({
    PaymentMethod: [PaymentMethod.CashOnDelivery, Validators.required]
  });

  // Expose Enum to Template
  PaymentMethodEnum = PaymentMethod;

  ngOnInit(): void {
    // Ensure user has items in cart before allowing checkout
    this.cartService.cart$.subscribe(cart => {
      if (cart && cart.Items.length === 0) {
        this.notification.error('Your cart is empty.');
        this.router.navigate(['/cart']);
      }
    });
  }

  placeOrder(): void {
    if (this.deliveryForm.invalid || this.paymentForm.invalid) return;

    this.isSubmitting.set(true);
    
    const payload = {
      ShippingAddress: this.deliveryForm.value.ShippingAddress,
      PaymentMethod: Number(this.paymentForm.value.PaymentMethod)
    };

    this.orderService.createOrder(payload).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        
        this.cartService.clearCart().subscribe();

        if (payload.PaymentMethod === PaymentMethod.OnlineCard && response.Data?.PaymentUrl) {
          
          window.location.href = response.Data.PaymentUrl;
          
        } else {
          this.notification.success('Order placed successfully!');
          this.router.navigate(['/orders/my-orders']);
        }
      },
      error: () => {
        this.isSubmitting.set(false);
        this.notification.error('Failed to create order. Please try again.');
      }
    });
  }
}